import {expect, type Locator, test} from '@playwright/test';

import {bodyTable, rangeLabel} from './table-bro.fixtures';
import {mount}                 from './table-bro.mount';

// The selection of rows as a user works with it: the checkboxes of the rows and of the header, the toolbar of the
// selection, and a deletion with its Undo in the line of the paginator.

/** The names of the rows, two pages of 5 rows. */
const names = ['Ivan', 'Boris', 'Pavel', 'Andrey', 'Sergey', 'Dmitry', 'Oleg'];

/** The row of the body table with the name. */
const row = (table: Locator, name: string): Locator => bodyTable(table).locator('tbody > tr[data-row-number]').filter({hasText: name});
const checkbox = (table: Locator, name: string): Locator => table.getByRole('checkbox', {name: `Select ${name}`, exact: true});
const pageCheckbox = (table: Locator): Locator => table.getByRole('checkbox', {name: 'Select all rows on the page'});
/** The widths of the columns to the fraction of a pixel, after their transition. */
const columnWidths = (table: Locator): Promise<number[]> => table.evaluate(async el => {
  await Promise.all(el.getAnimations({subtree: true}).filter(animation => animation instanceof CSSTransition).map(animation => animation.finished.catch(() => undefined)));

  return [...el.querySelector('.bro-header-row')!.children].map(cell => cell.getBoundingClientRect().width);
});
const selectedRows = (table: Locator): Locator => bodyTable(table).locator('tbody > tr[aria-selected="true"]');

/** A table with the selection, whose page deletes the selected rows and restores them. */
const selectionTable = (skin: string): string => `
  let people = ${JSON.stringify(names)}.map((name, i) => ({id: i + 1, name}));
  let previous = people;

  el.addEventListener('bro-action', ({detail: {action, data}}) => {
    const rows = data?.rows;

    if (action === 'people-delete') {
      previous = people;
      people = people.filter(person => !rows.includes(person));
      el.replaceRows(people);
      el.showToast({text: rows.length + ' people were deleted', action: {buttonTitle: 'Undo', eventType: 'people-restore'}});
    } else if (action === 'people-restore') {
      people = previous;
      el.replaceRows(people);
    }
  });
  document.body.prepend(el);
  el.configure({
    cols: [{title: 'Name', name: 'name', sortKey: 'name'}],
    rows: people,
    conf: {
      skin: '${skin}',
      toolbarTitle: 'People',
      rowSelection: true,
      texts: {checkbox: {rowLabel: row => 'Select ' + row.name}},
      components: {
        toolbarSelection: {
          buttons: [{buttonTitle: 'Delete', eventType: 'people-delete', ${skin === 'mat' ? "iconHTML: 'delete', buttonTooltip: 'Delete'" : ''}}]
        }
      }
    }
  });
`;

for (const skin of ['mat', 'bs', 'nv']) {
  test(`${skin}: the selection stays through a page and a sort, and its rows are deleted and restored @smoke`, async ({page}) => {
    const table = await mount(page, selectionTable(skin));

    await expect(pageCheckbox(table)).toBeEnabled();
    await checkbox(table, 'Boris').click();
    await expect(table.getByText('1 selected', {exact: true}).first()).toBeVisible();
    await expect(row(table, 'Boris')).toHaveAttribute('aria-selected', 'true');
    await expect(pageCheckbox(table)).toBeChecked({indeterminate: true});

    await pageCheckbox(table).click();
    await expect(selectedRows(table)).toHaveCount(5);
    await expect(pageCheckbox(table)).toBeChecked();

    // The checkbox of the header belongs to its page, the selection to the table
    await table.getByRole(skin === 'mat' ? 'button' : 'link', {name: 'Next page'}).click();
    await expect(rangeLabel(table)).toContainText('6 – 7 of 7');
    await expect(pageCheckbox(table)).not.toBeChecked();
    await expect(selectedRows(table)).toHaveCount(5);

    await pageCheckbox(table).focus();
    await page.keyboard.press('Escape');
    await expect(selectedRows(table)).toHaveCount(0);
    await expect(table.getByText('People', {exact: true}).first()).toBeVisible();

    // The rows change their pages, the selected ones stay selected
    await checkbox(table, 'Dmitry').click();
    await checkbox(table, 'Oleg').click();
    await table.locator('.bro-header-row').getByText('Name', {exact: true}).click();
    await expect(table.locator('.bro-header-row [aria-sort="descending"]')).toHaveCount(1);
    // The page of the last two names by the sort has no selected row: both went to the first page
    await expect(pageCheckbox(table)).toBeChecked({indeterminate: false, checked: false});
    await expect(selectedRows(table)).toHaveCount(2);

    const widths = await columnWidths(table);

    // By the keyboard: a click in Safari does not focus a button
    await table.getByRole('button', {name: 'Delete'}).focus();
    await page.keyboard.press('Enter');
    await expect(rangeLabel(table)).toContainText('of 5');
    await expect(table.locator('.bro-toast-text')).toHaveText('2 people were deleted');
    await expect(row(table, 'Oleg')).toHaveCount(0);
    // The toolbar with the focus is gone: the checkbox of the header takes it
    await expect(pageCheckbox(table)).toBeFocused();
    // Dmitry has the longest name: its column keeps its width without it
    expect(await columnWidths(table)).toEqual(widths);

    await table.getByRole('button', {name: 'Undo'}).click();
    await expect(rangeLabel(table)).toContainText('of 7');
    await expect(row(table, 'Oleg')).toHaveCount(1);
    await expect(table.locator('.bro-toast')).toHaveCount(0);
    expect(await columnWidths(table)).toEqual(widths);
  });

  test(`${skin}: the toolbar offers the rows of all the pages while rows are selected`, async ({page}) => {
    const table = await mount(page, selectionTable(skin));
    const offer = table.getByRole('button', {name: 'Select all 7'});

    await checkbox(table, 'Boris').click();
    await expect(offer).toBeVisible();

    // The page without selected rows has the button too
    await table.getByRole(skin === 'mat' ? 'button' : 'link', {name: 'Next page'}).click();
    await expect(rangeLabel(table)).toContainText('6 – 7 of 7');
    await expect(offer).toBeVisible();

    await offer.click();
    await expect(selectedRows(table)).toHaveCount(7);
    await expect(table.getByText('7 selected', {exact: true}).first()).toBeVisible();
    await expect(offer).toBeVisible();
  });

  test(`${skin}: the close button clears the selection and gives the search back its text`, async ({page}) => {
    const table = await mount(page, selectionTable(skin));

    await table.getByRole('button', {name: 'Search'}).click();
    await page.keyboard.type('Bor');
    await expect(rangeLabel(table)).toContainText('of 1');

    await checkbox(table, 'Boris').click();
    await expect(table.getByRole('textbox')).toBeHidden();

    await table.getByRole('button', {name: 'Clear selection'}).click();
    await expect(selectedRows(table)).toHaveCount(0);
    await expect(table.getByRole('textbox')).toHaveValue('Bor');
  });
}
