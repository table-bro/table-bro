// Writes the code of the examples of Docs for each framework into packages/mcp/src/docs/examples/<example>.ts, from the
// projects of samples/docs, which npm run build:samples compiles: the files of samples/docs/<framework>/src/<example>,
// the component first, with the code of its folder bootstrap for the skins without a framework. Run after a change of these files; --check only
// tells whether the modules are the ones of the files, and fails when they are not. The site runs it for its examples of
// the paid modules, with --samples, --target and --types of its own.
import fs          from 'node:fs';
import path        from 'node:path';
import {parseArgs} from 'node:util';

import {root} from './check-pack.mjs';

const frameworks = ['angular', 'react', 'solid', 'svelte', 'vue', 'vanilla'];
const {values: {check, samples, target, types}} = parseArgs({options: {
  check: {type: 'boolean', default: false},
  samples: {type: 'string', default: path.join(root, 'samples/docs')},
  target: {type: 'string', default: path.join(root, 'packages/mcp/src/docs/examples')},
  types: {type: 'string', default: '../examples.js'}
}});

/** The files of an example in the order of its tabs: the components, the data and the config, their elements, the server, the setup of the skin. */
const order = file => ['orders.ts', 'employees.ts', 'app-avatar.ts', 'queries.ts', 'api.ts', 'elements.d.ts', 'skin.ts', 'app.config.ts', 'angular.json'].indexOf(file) + 1;
/** The name of a file for the order of the components: a component of a framework before its element, as AddressForm.vue before address-form.ts. */
const nameOf = file => `${path.parse(file).name.replaceAll('-', '').toLowerCase()} ${path.extname(file) === '.ts'}`;

const escape = code => code.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
const examples = [...new Set(frameworks.flatMap(framework => fs.readdirSync(path.join(samples, framework, 'src'), {withFileTypes: true}).filter(entry => entry.isDirectory()).map(entry => entry.name)))].sort();
let stale = false;

for (const example of examples) {
  const code = frameworks.map(framework => {
    const folder = path.join(samples, framework, 'src', example);

    if (!fs.existsSync(folder)) {
      throw new Error(`samples/docs/${framework} has no example ${example}`);
    }

    const read = file => escape(fs.readFileSync(path.join(folder, file), 'utf8'));
    const names = fs.readdirSync(folder, {withFileTypes: true}).filter(entry => entry.isFile()).map(entry => entry.name);
    const files = names.sort((a, b) => order(a) - order(b) || nameOf(a).localeCompare(nameOf(b))).map(file => {
      // The code of a file with the skin Bootstrap is in the folder bootstrap, next to the files that both have
      const bootstrap = fs.existsSync(path.join(folder, 'bootstrap', file)) ? `, bootstrap: \`${read(`bootstrap/${file}`).replaceAll('from \'../', 'from \'./')}\`` : '';

      return `    {file: '${file}', language: '${path.extname(file).slice(1)}', code: \`${read(file)}\`${bootstrap}}`;
    });

    return `  ${framework}: [\n${files.join(',\n')}\n  ]`;
  });
  const name = example.replace(/-(\w)/g, (match, letter) => letter.toUpperCase());
  const file = path.join(target, `${example}.ts`);
  const text = `// Written by npm run sync:docs-examples from samples/docs: change the files there\nimport type {BroDocExampleFiles} from '${types}';\n\n/** The code of the example ${example} in each framework. */\nexport const ${name}Files: BroDocExampleFiles = {\n${code.join(',\n')}\n};\n`;

  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text) {
    stale = true;

    if (!check) {
      fs.mkdirSync(target, {recursive: true});
      fs.writeFileSync(file, text);
      console.log(`Wrote ${path.relative(process.cwd(), file)}`);
    }
  }
}

if (check && stale) {
  console.error('The examples of Docs are not the files of samples/docs: run npm run sync:docs-examples');
  process.exit(1);
}
