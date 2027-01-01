import fs   from 'node:fs';
import path from 'node:path';

import {expect, type Page, test} from '@playwright/test';

import {bodyTable} from './table-bro.fixtures';

// The examples of Docs in every framework, as `npm run build:samples docs` builds the projects of samples/docs: the
// code that a reader copies runs here, and one scenario checks all of its frameworks.

const dist = path.join(__dirname, '../dist/samples/docs');
const origin = 'http://samples.localhost';
const frameworks = ['angular', 'react', 'solid', 'svelte', 'vue', 'vanilla'];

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
  test(`the example row-context-menu in ${framework} deletes the row of the menu`, async ({page}) => {
    const errors = await openExample(page, framework, 'row-context-menu');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');

    await expect(rows).toHaveCount(3);
    // The end of the first motion of the rows closes a menu that opened during it
    await expect(async () => {
      await rows.nth(1).locator('td').nth(1).click({button: 'right', timeout: 1000});
      await page.locator('[role="menuitem"]', {hasText: 'Delete'}).click({timeout: 1000});
    }).toPass();
    await expect(rows).toHaveCount(2);
    await expect(rows.nth(1)).toContainText('Sleek Granite Lamp');
    expect(errors).toEqual([]);
  });

  test(`the example multi-row-selection-server in ${framework} deletes the rows on the server and restores them`, async ({page}) => {
    const all = Array.from({length: 12}, (_, i) => ({id: i + 1, description: `Order ${i + 1}`, price: 10 + i}));
    let orders = all;

    // openExample() routes the files of the page, and these are the requests of its api.ts
    await page.route('**/api/orders/*', route => {
      const body = route.request().postDataJSON();
      const action = route.request().url().split('/').pop();

      if (action === 'search') {
        return route.fulfill({json: {rows: orders.slice((body.page - 1) * body.pageSize, body.page * body.pageSize), total: orders.length}});
      }

      orders = (action === 'delete') ? orders.filter(({id}) => !body.ids.includes(id)) : all;

      return route.fulfill({json: {}});
    });

    const errors = await openExample(page, framework, 'multi-row-selection-server');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');

    await expect(rows.first()).toContainText('Order 1');
    await rows.first().getByRole('checkbox').click({force: true});
    await page.getByRole('button', {name: 'Delete'}).click();
    await expect(rows.first()).toContainText('Order 2');

    await page.getByRole('button', {name: 'Undo'}).click();
    await expect(rows.first()).toContainText('Order 1');
    expect(errors).toEqual([]);
  });

  test(`the example custom-user-filters in ${framework} filters the rows by the switch of the page`, async ({page}) => {
    const errors = await openExample(page, framework, 'custom-user-filters');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');
    const price50Plus = page.getByLabel('Price $50+');

    await expect(rows).toHaveCount(3);
    await price50Plus.click({force: true});
    await expect(rows).toHaveCount(2);
    await price50Plus.click({force: true});
    await expect(rows).toHaveCount(3);
    expect(errors).toEqual([]);
  });

  test(`the example filter-drawer in ${framework} filters the rows by the fields of the drawer`, async ({page}) => {
    const errors = await openExample(page, framework, 'filter-drawer');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');

    await expect(rows).toHaveCount(3);
    await page.locator('table-bro').getByRole('button', {name: 'Filters'}).click();
    await page.locator('input[name="priceFrom"]').fill('50');
    await expect(rows).toHaveCount(2);
    await page.getByRole('button', {name: 'Clear'}).last().click();
    await expect(rows).toHaveCount(3);
    expect(errors).toEqual([]);
  });

  test(`the example table-states-lottie in ${framework} plays the animation of a state`, async ({page}) => {
    await page.route('**/api/orders', route => route.fulfill({json: []}));

    const errors = await openExample(page, framework, 'table-states-lottie');

    await expect(page.locator('table-bro')).toContainText('No data');
    // The player has loaded the file of the package and rendered it
    await expect(page.locator('table-bro lottie-player svg').first()).toBeAttached();
    expect(errors).toEqual([]);
  });

  test(`the example default-details-progress in ${framework} opens the details once they have loaded`, async ({page}) => {
    const errors = await openExample(page, framework, 'default-details-progress');
    const rows = bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]');
    const details = page.locator('table-bro').getByText('Some details here: Ergonomic Steel Chair');

    await expect(rows).toHaveCount(3);
    // The first renders of the table after its load drop the details that opened during them
    await expect(async () => {
      await rows.first().locator('bro-details-button').click();
      // The content stays after the move of the details into their row
      await expect(details).toBeVisible({timeout: 4000});
    }).toPass();
    await expect.poll(() => details.evaluate(element => element.closest('tr')!.getBoundingClientRect().height)).toBeGreaterThan(20);
    expect(errors).toEqual([]);
  });

  test(`the example custom-cell in ${framework} shows a switch in each row`, async ({page}) => {
    const errors = await openExample(page, framework, 'custom-cell');
    const cells = bodyTable(page.locator('table-bro')).locator('bro-cell-switch');
    // The switches of Solid SUID and Vue Vuetify are checkboxes
    const switches = cells.getByRole('switch').or(cells.getByRole('checkbox'));

    await expect(switches).toHaveCount(3);
    await expect(switches.nth(0)).toBeChecked();
    await expect(switches.nth(1)).not.toBeChecked();
    await switches.nth(1).click({force: true});
    await expect(switches.nth(1)).toBeChecked();
    expect(errors).toEqual([]);
  });

  test(`the example tags-texts in ${framework} shows its text in a cell without tags`, async ({page}) => {
    const errors = await openExample(page, framework, 'tags-texts');

    await expect(bodyTable(page.locator('table-bro')).locator('tbody > tr[data-row-number]').nth(1)).toContainText('No tags');
    expect(errors).toEqual([]);
  });

  test(`the example language in ${framework} changes the texts of the table`, async ({page}) => {
    const errors = await openExample(page, framework, 'language');
    const table = page.locator('table-bro');

    await expect(table).toContainText('1 – 3 of 3');
    await page.getByRole('button', {name: 'Deutsch'}).click();
    await expect(table).toContainText('1 – 3 von 3');
    await expect(table).toContainText('Nr.');
    await expect(table).toContainText('Keine Tags');
    await page.getByRole('button', {name: 'English'}).click();
    await expect(table).toContainText('1 – 3 of 3');
    await expect(table).toContainText('No tags');
    expect(errors).toEqual([]);
  });
}
