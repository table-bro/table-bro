// The merge of a pull request by fast-forward: main moves to the last commit of the pull request, the commit on which CI
// passed, so its commits keep their hashes, authors and committers, and main keeps a linear history. GitHub has no
// button for it, so the script pushes that commit to main, and GitHub marks the pull request as merged. Run as
// `npm run merge:pr -- <number>`, or with --dry-run after the number to check only. The push to main bypasses the
// ruleset of main, which only maintainers can do; the script checks first what the ruleset asks of a pull request.
import {execFileSync, spawnSync} from 'node:child_process';

const remote = 'origin';

/**
 * Runs a command and returns its output; a failed command stops the script, after the command has printed its error.
 * @param command - the program
 * @param args - its arguments
 */
function run(command, args) {
  try {
    return execFileSync(command, args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit']}).trim();
  } catch {
    process.exit(1);
  }
}

/**
 * Runs `gh api` and returns its answer as JSON.
 * @param args - the arguments of `gh api`
 */
function api(args) {
  return JSON.parse(run('gh', ['api', ...args]));
}

/**
 * Lists the reasons why the pull request cannot reach main by fast-forward; an empty list lets it.
 * @param pr - the pull request, as `gh pr view` gives it
 * @param repo - the repository, as `gh repo view` gives it
 * @param head - the last commit of the pull request
 */
function problems(pr, repo, head) {
  const result = [];
  const main = repo.defaultBranchRef.name;
  const rules = api([`repos/${repo.nameWithOwner}/rules/branches/${main}`]);
  const pullRequestRule = rules.find(rule => rule.type === 'pull_request')?.parameters;
  const required = rules.filter(rule => rule.type === 'required_status_checks')
    .flatMap(rule => rule.parameters.required_status_checks.map(check => check.context));

  if (pr.state !== 'OPEN') {
    result.push(`the pull request is ${pr.state.toLowerCase()}`);
  }

  if (pr.baseRefName !== main) {
    result.push(`the pull request goes to ${pr.baseRefName}, not to ${main}`);
  }

  if (spawnSync('git', ['merge-base', '--is-ancestor', `${remote}/${main}`, head]).status !== 0) {
    result.push(`the branch is not on top of ${main}: rebase it on ${main}`);
  } else if (run('git', ['rev-list', '--merges', `${remote}/${main}..${head}`])) {
    result.push('the branch has merge commits: rebase it without them');
  }

  // The checks of the last commit: the latest run of each, as GitHub shows them on the pull request
  const checks = api([`repos/${repo.nameWithOwner}/commits/${head}/check-runs?per_page=100`]).check_runs;

  for (const name of required) {
    const check = checks.find(checkRun => checkRun.name === name);

    if (check?.conclusion !== 'success') {
      result.push(`the check "${name}" is ${check ? check.conclusion ?? check.status : 'missing'}`);
    }
  }

  if (pullRequestRule?.required_approving_review_count > 0 && pr.reviewDecision !== 'APPROVED') {
    result.push(`the pull request needs ${pullRequestRule.required_approving_review_count} approving review(s)`);
  }

  if (pullRequestRule?.required_review_thread_resolution) {
    const [owner, name] = repo.nameWithOwner.split('/');
    const threads = api(['graphql', '-F', `number=${pr.number}`, '-f', `owner=${owner}`, '-f', `name=${name}`, '-f',
      'query=query($owner: String!, $name: String!, $number: Int!) {repository(owner: $owner, name: $name) {pullRequest(number: $number) {reviewThreads(first: 100) {nodes {isResolved}}}}}'])
      .data.repository.pullRequest.reviewThreads.nodes;
    const open = threads.filter(thread => !thread.isResolved).length;

    if (open) {
      result.push(`${open} conversation(s) of the review are not resolved`);
    }
  }

  return result;
}

const [number, ...flags] = process.argv.slice(2);

if (!/^\d+$/.test(number ?? '') || flags.some(flag => flag !== '--dry-run')) {
  console.error('Usage: npm run merge:pr -- <number of the pull request> [--dry-run]');
  process.exit(1);
}

const repo = JSON.parse(run('gh', ['repo', 'view', '--json', 'nameWithOwner,defaultBranchRef']));
const pr = JSON.parse(run('gh', ['pr', 'view', number, '--json', 'number,title,url,state,baseRefName,headRefOid,reviewDecision']));
const main = repo.defaultBranchRef.name;

// The last commit of the pull request comes by its ref on GitHub, which serves the pull requests of forks too; it is
// fetched last, so FETCH_HEAD names it
run('git', ['fetch', '--quiet', remote, main]);
run('git', ['fetch', '--quiet', remote, `pull/${number}/head`]);

const head = run('git', ['rev-parse', 'FETCH_HEAD']);

if (head !== pr.headRefOid) {
  console.error(`The pull request moved to ${pr.headRefOid} while it was fetched: run the script again.`);
  process.exit(1);
}

console.log(`#${pr.number} ${pr.title}\n${pr.url}\n\nThe commits that ${main} gets (author | committer):`);
console.log(run('git', ['log', '--reverse', '--format=%h %s%n        %an <%ae> | %cn <%ce>', `${remote}/${main}..${head}`]) || '(none)');

const found = problems(pr, repo, head);

if (found.length) {
  console.error(`\nThe pull request cannot reach ${main} by fast-forward:\n${found.map(problem => `- ${problem}`).join('\n')}`);
  process.exit(1);
}

if (flags.includes('--dry-run')) {
  console.log(`\nThe pull request can reach ${main} by fast-forward to ${head.slice(0, 7)}.`);
  process.exit(0);
}

// A push without force: if main moved since the fetch, git refuses it and prints why
if (spawnSync('git', ['push', remote, `${head}:refs/heads/${main}`], {stdio: 'inherit'}).status !== 0) {
  process.exit(1);
}

for (let attempt = 0; attempt < 20; attempt++) {
  const {state} = JSON.parse(run('gh', ['pr', 'view', number, '--json', 'state']));

  if (state === 'MERGED') {
    console.log(`\n${main} is at ${head.slice(0, 7)}, and GitHub marks the pull request as merged.`);
    process.exit(0);
  }

  await new Promise(resolve => setTimeout(resolve, 3000));
}

console.error(`\n${main} is at ${head.slice(0, 7)}, but GitHub does not mark the pull request as merged yet: look at ${pr.url}.`);
process.exit(1);
