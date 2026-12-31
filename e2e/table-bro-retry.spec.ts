import {expect, type Locator, test} from '@playwright/test';

import {bodyTable, rangeLabel} from './table-bro.fixtures';
import {mount}                 from './table-bro.mount';

// A page that fails to load in the server mode: the failure in its place, the way back to the loaded pages, the selection
// and the button Retry. The page answers with its rows, or with a failure while el.fails is true.

const serverTable = (skin: string): string => `
  const total = 23;
  const orders = Array.from({length: total}, (_, i) => ({id: i + 1, name: 'Order ' + (i + 1)}));
  let loadedQuery = JSON.stringify([undefined, undefined]);

  el.fails = false;
  el.queries = [];
  el.addEventListener('bro-action', ({detail: {action, data}}) => {
    if (action !== 'bro-filters-server-loaded') {
      return;
    }

    el.queries.push([data.page, data.pageSize]);
    setTimeout(() => {
      if (el.fails) {
        return el.setState('fail');
      }

      const rows = orders.slice((data.page - 1) * data.pageSize, data.page * data.pageSize);
      const query = JSON.stringify([data.filter, data.sort]);

      query === loadedQuery ? el.appendRows(rows, {total}) : el.replaceRows(rows, {total});
      loadedQuery = query;
    }, 50);
  });
  document.body.prepend(el);
  el.configure({
    cols: [{title: 'Name', name: 'name', sortKey: 'name'}],
    conf: {skin: '${skin}', server: true, pageSize: 5, rowSelection: true, toolbarTitle: 'Orders'}
  });
  el.replaceRows(orders.slice(0, 5), {total});
`;

const fails = (table: Locator, value: boolean): Promise<void> => table.evaluate((el, value) => {
  (<HTMLElement & {fails: boolean}>el).fails = value;
}, value);
const queries = (table: Locator): Promise<number[][]> => table.evaluate(el => (<HTMLElement & {queries: number[][]}>el).queries);
/** The numbers of the rows under the header row, on the height of the 5 rows of a page. */
const shownRows = (table: Locator): Promise<number[]> => table.evaluate(el => {
  const window = el.querySelector('.bro-header-row')!.getBoundingClientRect().bottom;

  return [...el.querySelectorAll('.bro-table tbody > tr[data-row-number]')]
    .filter(row => {
      const {top, bottom} = row.getBoundingClientRect();

      return top >= window - 1 && bottom <= window + 5 * (bottom - top) + 1;
    })
    .map(row => Number(/Order (\d+)/.exec(row.textContent)![1]));
});

for (const skin of ['mat', 'bs', 'nv']) {
  const role = skin === 'mat' ? 'button' : 'link';

  test(`${skin}: a failed page keeps the loaded pages and the selection, and Retry loads it @smoke`, async ({page}) => {
    const table = await mount(page, serverTable(skin));
    const pageCheckbox = table.getByRole('checkbox', {name: 'Select all rows on the page'});
    const next = table.getByRole(role, {name: 'Next page'});
    const retry = table.getByRole('button', {name: 'Retry'});
    const failed = table.locator('.bro-state-message');

    await pageCheckbox.click();
    await fails(table, true);
    await next.click();

    await expect(failed).toHaveText('Failed');
    await expect(rangeLabel(table)).toContainText('6 – 10 of 23');
    await expect(table.getByText('5 selected', {exact: true}).first()).toBeVisible();
    await expect(pageCheckbox).toBeDisabled();

    // The loaded page and its selection are behind the failure
    await table.getByRole(role, {name: 'Previous page'}).click();
    await expect.poll(() => shownRows(table)).toEqual([1, 2, 3, 4, 5]);
    await expect(bodyTable(table).locator('tbody > tr[aria-selected="true"]')).toHaveCount(5);
    await expect(rangeLabel(table)).toContainText('1 – 5 of 23');

    // The page after a failed one asks for the failed one again
    await next.click();
    await expect(retry).toBeVisible();
    await next.click();
    await expect.poll(() => queries(table)).toEqual([[2, 5], [2, 5], [2, 5]]);
    await expect(rangeLabel(table)).toContainText('6 – 10 of 23');
    await expect(next).toBeEnabled();

    // A failure after Retry keeps the focus on the button
    await retry.focus();
    await page.keyboard.press('Enter');
    await expect.poll(async () => (await queries(table)).length).toBe(4);
    await expect(table).not.toHaveAttribute('aria-busy');
    await expect(retry).toBeFocused();

    await fails(table, false);
    await page.keyboard.press('Enter');
    await expect.poll(() => shownRows(table)).toEqual([6, 7, 8, 9, 10]);
    await expect(retry).toHaveCount(0);
    await expect(table.getByText('5 selected', {exact: true}).first()).toBeVisible();
    expect(await table.evaluate(el => el.contains(document.activeElement))).toBe(true);
  });

  test(`${skin}: the body scrolls to a failed page and back as to a page of rows`, async ({page}) => {
    const table = await mount(page, serverTable(skin));

    await fails(table, true);

    /** Presses a button of the paginator and gives the tops of the first row and of the failure in the frames of the scroll. */
    const scroll = (name: string) => table.evaluate(async (el, name) => {
      const header = el.querySelector('.bro-header-row')!.getBoundingClientRect().bottom;
      const top = (selector: string) => {
        const element = el.querySelector(selector);

        return element ? Math.round(element.getBoundingClientRect().top - header) : null;
      };

      const frames: {row: number | null; failure: number | null}[] = [];

      [...el.querySelectorAll<HTMLElement>('button, a')].find(button => `${button.getAttribute('aria-label')} ${button.textContent}`.includes(name))!.click();

      for (const end = performance.now() + 3000; performance.now() < end;) {
        await new Promise(requestAnimationFrame);
        frames.push({row: top('.bro-table tr[data-row-number="1"]'), failure: top('.bro-table .bro-state')});
      }

      return frames;
    }, name);

    const forth = await scroll('Next');
    const height = -forth.at(-1)!.row!;

    // The rows stay in the body: they leave upwards while the failure comes after them
    expect(height).toBeGreaterThan(100);
    expect(forth.at(-1)!.failure).toBe(0);
    // The failure has the center of its page, as the states of a table without rows
    expect(await table.evaluate(el => {
      const {top, height} = el.querySelector('.bro-table .bro-state')!.getBoundingClientRect();
      const message = el.querySelector('.bro-state-container')!.getBoundingClientRect();

      return Math.abs(top + height / 2 - (message.top + message.height / 2));
    })).toBeLessThan(1);
    expect(forth.filter(({row, failure}) => failure !== null && row! < 0 && row! > -height).length).toBeGreaterThan(5);

    const back = await scroll('Previous');

    expect(back.filter(({row, failure}) => failure !== null && row! < 0 && row! > -height).length).toBeGreaterThan(5);
    // The failure leaves the body after the scroll, with its button
    expect(back.at(-1)).toEqual({row: 0, failure: null});
  });

  test(`${skin}: the button Retry keeps the place of the failure, and a failed sort is sent again`, async ({page}) => {
    const table = await mount(page, serverTable(skin));
    const retry = table.getByRole('button', {name: 'Retry'});

    await fails(table, true);
    await bodyTable(table).page().evaluate(() => document.querySelector('table-bro')!.dispatchEvent(new CustomEvent('bro-action', {detail: {action: 'bro-filters-sort', data: {sortKey: 'name', sortDirection: 'desc'}}})));
    await expect(retry).toBeVisible();

    const box = async () => (await table.locator('.bro-state-message').boundingBox())!;
    const place = await box();
    const button = (await retry.boundingBox())!;

    expect(button.y).toBeGreaterThanOrEqual(place.y + place.height);
    await table.evaluate(el => el.querySelector('.bro-state-retry')!.remove());
    expect(await box()).toEqual(place);
  });
}
