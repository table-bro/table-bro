import fs   from 'node:fs';
import path from 'node:path';

import {expect, type Page, test} from '@playwright/test';

import {bodyTable} from './table-bro.fixtures';

// The examples of Docs in every framework, as `npm run build:samples docs` builds the projects of samples/docs: the
// code that a reader copies runs here, and one scenario checks all of its frameworks.

const dist = path.join(__dirname, '../dist/samples/docs');
const origin = 'http://samples.localhost';
const frameworks = ['react', 'solid', 'svelte', 'vue', 'vanilla'];

/**
 * Opens an example in a framework from the built files and returns the errors of its page.
 * @param page - the page of the test
 * @param framework - the folder of samples/docs
 * @param example - the folder of the example
 */
async function openExample(page: Page, framework: string, example: string): Promise<string[]> {
  test.skip(!fs.existsSync(path.join(dist, framework)), `npm run build:samples builds the page of samples/docs/${framework}`);

  const errors: string[] = [];

  page.on('pageerror', error => errors.push(error.message));

  await page.route(`${origin}/samples/docs/${framework}/**`, route => {
    const file = path.join(dist, framework, new URL(route.request().url()).pathname.slice(`/samples/docs/${framework}/`.length));

    return route.fulfill({path: fs.statSync(file).isDirectory() ? path.join(file, 'index.html') : file});
  });

  await page.goto(`${origin}/samples/docs/${framework}/?example=${example}`);

  return errors;
}

for (const framework of frameworks) {
  test(`the example multi-row-selection in ${framework} deletes the selected rows and brings them back`, async ({page}) => {
    const errors = await openExample(page, framework, 'multi-row-selection');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');

    await expect(rows).toHaveCount(3);
    await rows.nth(0).getByRole('checkbox').click({force: true});
    await rows.nth(2).getByRole('checkbox').click({force: true});
    await page.getByRole('button', {name: 'Delete'}).click();
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText('Handcrafted Wooden Table');

    await page.getByRole('button', {name: 'Undo'}).click();
    await expect(rows).toHaveCount(3);
    expect(errors).toEqual([]);
  });
}
