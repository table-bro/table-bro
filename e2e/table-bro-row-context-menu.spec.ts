import {expect, type Locator, type Page, test} from '@playwright/test';

import {bodyTable} from './table-bro.fixtures';
import {mount}     from './table-bro.mount';

// The context menu of a row in the skin mat as a user works with it: by a right click, by the button More and by the
// keyboard, for a row alone and for the selected ones. The other skins have no menu.

/** The names of the rows, two pages of 5 rows. */
const names = ['Ivan', 'Boris', 'Pavel', 'Andrey', 'Sergey', 'Dmitry', 'Oleg'];

const row = (table: Locator, name: string): Locator => bodyTable(table).locator('tbody > tr[data-row-number]').filter({hasText: name});
const more = (table: Locator, name: string): Locator => table.getByRole('button', {name: `Actions of ${name}`, exact: true});
const checkbox = (table: Locator, name: string): Locator => table.getByRole('checkbox', {name: `Select ${name}`, exact: true});
const selectedNames = (table: Locator): Promise<string[]> => bodyTable(table).locator('tbody > tr[aria-selected="true"]').evaluateAll((rows, names) => rows.map(row => names.find(name => row.textContent!.includes(name))!), names);
// The menu is in the overlay of the page, outside the table
const menu = (page: Page, name: string): Locator => page.getByRole('menu', {name: `Actions of ${name}`, exact: true});
/** The actions of the application, with the names of their rows. */
const actions = (page: Page): Promise<string[]> => page.evaluate(() => (window as typeof window & {menuActions: string[]}).menuActions);

/** A table whose page deletes the rows of the menu and tells its actions. */
const menuTable = (conf = ''): string => `
  let people = ${JSON.stringify(names)}.map((name, i) => ({id: i + 1, name, city: 'Prague', active: i === 0}));

  window.menuActions = [];
  el.addEventListener('bro-action', ({detail: {action, data}}) => {
    const rows = data?.rows;

    if (action.startsWith('people-')) {
      window.menuActions.push(action + ': ' + rows.map(({name}) => name).join(', '));
    }

    if (action === 'people-delete') {
      people = people.filter(person => !rows.includes(person));
      el.replaceRows(people);
    }
  });
  document.body.prepend(el);
  el.configure({
    cols: [
      {title: 'Name', name: 'name', sortKey: 'name'},
      {title: 'City', name: 'city'},
      {title: '', name: 'details', component: {selector: 'bro-details-button', attrs: {title: 'Details', name: 'bro-details-toggle'}, event: 'action'}}
    ],
    rows: people,
    conf: {
      skin: 'mat',
      toolbarTitle: 'People',
      rowSelection: true,
      rowDetailsComponent: 'e2e-person-details',
      texts: {checkbox: {rowLabel: row => 'Select ' + row.name}, rowContextMenu: {label: row => 'Actions of ' + row.name}},
      rowContextMenu: {
        options: ({row, rows}) => [
          {value: 'people-open', title: 'Open', iconHTML: 'open_in_new', disabled: rows.length > 1},
          {value: 'people-active', title: 'Active', type: 'checkbox', checked: row.active},
          {divider: true},
          {value: 'people-delete', title: 'Delete ' + rows.length, iconHTML: 'delete'}
        ]
      },
      ${conf}
    }
  });
`;

test('mat: a right click selects its row and opens the menu at the pointer, and an item acts for the row @smoke', async ({page}) => {
  const table = await mount(page, menuTable());

  await checkbox(table, 'Ivan').click();
  await row(table, 'Pavel').getByText('Prague').click({button: 'right', position: {x: 5, y: 5}});
  await expect(menu(page, 'Pavel')).toBeVisible();
  expect(await selectedNames(table)).toEqual(['Pavel']);

  const point = (await row(table, 'Pavel').getByText('Prague').boundingBox())!;
  const panel = (await menu(page, 'Pavel').boundingBox())!;

  expect(Math.abs(panel.x - point.x - 5)).toBeLessThan(2);
  expect(Math.abs(panel.y - point.y - 5)).toBeLessThan(10);
  await expect(page.getByRole('menuitemcheckbox', {name: 'Active'})).toHaveAttribute('aria-checked', 'false');

  await page.getByRole('menuitem', {name: 'Delete 1'}).click();
  await expect(menu(page, 'Pavel')).toHaveCount(0);
  await expect(row(table, 'Pavel')).toHaveCount(0);
  expect(await actions(page)).toEqual(['people-delete: Pavel']);
});

test('mat: the menu of a selected row acts for all the selected rows @smoke', async ({page}) => {
  const table = await mount(page, menuTable());

  await checkbox(table, 'Ivan').click();
  await checkbox(table, 'Andrey').click();
  await row(table, 'Andrey').getByText('Prague').click({button: 'right'});
  expect(await selectedNames(table)).toEqual(['Ivan', 'Andrey']);
  await expect(page.getByRole('menuitem', {name: 'Open'})).toBeDisabled();

  await page.getByRole('menuitem', {name: 'Delete 2'}).click();
  await expect(row(table, 'Ivan')).toHaveCount(0);
  await expect(row(table, 'Andrey')).toHaveCount(0);
  expect(await actions(page)).toEqual(['people-delete: Ivan, Andrey']);
});

test('mat: the button More works by the keyboard, keeps the selection and takes the focus back @smoke', async ({page}) => {
  const table = await mount(page, menuTable());

  await checkbox(table, 'Ivan').click();
  await more(table, 'Boris').focus();
  await page.keyboard.press('Enter');
  await expect(menu(page, 'Boris')).toBeVisible();
  await expect(page.getByRole('menuitem', {name: 'Open'})).toBeFocused();
  await expect(more(table, 'Boris')).toHaveAttribute('aria-expanded', 'true');

  await page.keyboard.press('Escape');
  await expect(menu(page, 'Boris')).toHaveCount(0);
  await expect(more(table, 'Boris')).toBeFocused();
  await expect(more(table, 'Boris')).not.toHaveAttribute('aria-expanded', 'true');
  expect(await actions(page)).toEqual([]);

  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', {name: 'Open'})).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(menu(page, 'Boris')).toHaveCount(0);
  await expect(more(table, 'Boris')).toBeFocused();
  // The row is out of the selection: the action is for it alone, and the selection stays
  expect(await actions(page)).toEqual(['people-active: Boris']);
  expect(await selectedNames(table)).toEqual(['Ivan']);
});

test('mat: a right click keeps the selection with selectOnRightClick: false', async ({page}) => {
  const table = await mount(page, menuTable('rowContextMenu: {selectOnRightClick: false, options: [{value: \'people-open\', title: \'Open\'}]}'));

  await checkbox(table, 'Ivan').click();
  await row(table, 'Boris').getByText('Prague').click({button: 'right'});
  await page.getByRole('menuitem', {name: 'Open'}).click();
  expect(await actions(page)).toEqual(['people-open: Boris']);
  expect(await selectedNames(table)).toEqual(['Ivan']);
});

test('mat: the buttons More and Details stay together at the right edge of the table', async ({page}) => {
  const table = await mount(page, menuTable());

  for (const width of [1280, 800]) {
    await page.setViewportSize({width, height: 720});

    await expect.poll(async () => {
      const box = async (locator: Locator) => (await locator.boundingBox())!;
      const [tr, moreButton, details] = await Promise.all([box(row(table, 'Ivan')), box(more(table, 'Ivan')), box(row(table, 'Ivan').getByRole('button', {name: 'Details'}))]);

      return {
        edge: Math.round(tr.x + tr.width - details.x - details.width),
        together: details.x - moreButton.x - moreButton.width < 24
      };
    }).toEqual({edge: 24, together: true});
  }
});
