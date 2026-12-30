import type {BroActionDetail, BroConfig, BroQuery, BroRow, TableBroHTMLElement} from '@table-bro/core';

import {afterEach, describe, expect, it} from 'vitest';

import {withRowSelection} from './table-bro.native';

withRowSelection();

interface Order extends BroRow {
  id: number;
  name: string;
}

const total = 23;
const orders: Order[] = Array.from({length: total}, (_, i) => ({id: i + 1, name: `Order ${i + 1}`}));
const pageOf = ({page, pageSize}: Pick<BroQuery, 'page' | 'pageSize'>) => orders.slice((page - 1) * pageSize, page * pageSize);

/** A table of the server mode with its first page, the queries that it sends and all its actions. */
function serverTable(conf: Partial<BroConfig<Order>> = {}) {
  const table = <TableBroHTMLElement>document.createElement('table-bro');
  const actions: BroActionDetail<Order>[] = [];

  table.addEventListener('bro-action', event => actions.push((<CustomEvent>event).detail));
  document.body.append(table);
  table.configure<Order>({
    cols: [{title: 'Name', name: 'name', sortKey: 'name'}],
    conf: {skin: 'nv', server: true, pageSize: 5, rowSelection: true, ...conf}
  });
  table.replaceRows(orders.slice(0, 5), {total});

  const queries = () => actions.filter(({action}) => action === 'bro-filters-server-loaded').map(({data}) => <BroQuery>data);

  return {table, actions, queries};
}

const page = (table: Element, name: string) => Array.from(table.querySelectorAll<HTMLElement>('bro-paginator a')).find(link => link.textContent!.includes(name))!.click();
const range = (table: Element) => table.querySelector('bro-paginator')!.textContent!.match(/\d+ – \d+ of \d+|0 of \d+/)?.[0];
const retry = (table: Element) => table.querySelector<HTMLElement>('.bro-state-retry button');
const names = (table: Element) => Array.from(table.querySelectorAll<HTMLElement>('.bro-table .bro-row[data-row-number]')).map(row => row.textContent!.match(/Order \d+/)![0]);
const message = (table: Element) => table.querySelector('.bro-state-message')?.textContent;
const setPageSize = (table: Element, pageSize: number) => {
  const select = table.querySelector<HTMLSelectElement>('bro-paginator select')!;

  select.value = `${pageSize}`;
  select.dispatchEvent(new Event('change', {bubbles: true}));
};

afterEach(() => document.body.replaceChildren());

describe('a page that failed to load', () => {
  it('shows the failure in its place, with the loaded pages and the selection behind it', () => {
    const {table, queries} = serverTable();

    table.querySelector<HTMLInputElement>('.bro-header-row input[type="checkbox"]')!.click();
    page(table, 'Next');
    table.setState('fail');

    expect(message(table)).toBe('Failed');
    expect(range(table)).toBe('6 – 10 of 23');
    expect(table.textContent).toContain('5 selected');
    expect(table.querySelector<HTMLInputElement>('.bro-header-row input[type="checkbox"]')!.disabled).toBe(true);

    page(table, 'Previous');
    expect(names(table)).toEqual(pageOf({page: 1, pageSize: 5}).map(({name}) => name));
    expect(range(table)).toBe('1 – 5 of 23');
    expect(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]').length).toBe(5);

    // The page asks for its rows again without the button
    page(table, 'Next');
    expect(queries().map(query => query.page)).toEqual([2, 2]);
    table.appendRows(pageOf(queries().at(-1)!), {total});
    expect(names(table).length).toBe(10);
  });

  it('sends the same query by Retry, once until the answer', () => {
    const {table, queries} = serverTable();

    page(table, 'Next');
    table.setState('fail');
    retry(table)!.focus();
    retry(table)!.click();
    retry(table)!.click();

    expect(queries()).toEqual([{page: 2, pageSize: 5}, {page: 2, pageSize: 5}]);

    // The next failure keeps the focus on its new button
    table.setState('fail');
    expect(document.activeElement).toBe(retry(table));

    retry(table)!.click();
    table.appendRows(pageOf(queries().at(-1)!), {total});

    expect(names(table).length).toBe(10);
    expect(range(table)).toBe('6 – 10 of 23');
    expect(retry(table)).toBeNull();
    expect(table.contains(document.activeElement)).toBe(true);
  });

  it('asks for the failed page again instead of the page after it', () => {
    const {table, queries} = serverTable();

    page(table, 'Next');
    table.setState('fail');
    page(table, 'Next');

    expect(queries().map(query => query.page)).toEqual([2, 2]);
    expect(range(table)).toBe('6 – 10 of 23');
  });

  it('takes the height of a new page size, and a smaller one shows the loaded rows again', () => {
    const {table, queries} = serverTable();
    const height = () => parseFloat(table.querySelector<HTMLElement>('.bro-table .bro-state')!.parentElement!.style.height);

    page(table, 'Next');
    table.setState('fail');

    const small = height();

    setPageSize(table, 20);
    expect(queries().at(-1)).toEqual({page: 1, pageSize: 20});
    table.setState('fail');
    // The 5 loaded rows stay on the page, and the failure takes the place of the other 15
    expect(height()).toBe(small * 3);
    expect(names(table).length).toBe(5);
    expect(range(table)).toBe('1 – 20 of 23');

    // The server gives the whole page: the table adds only the rows that it does not have
    retry(table)!.click();
    table.appendRows(pageOf(queries().at(-1)!), {total});
    expect(names(table)).toEqual(orders.slice(0, 20).map(({name}) => name));
  });

  it('keeps the loaded rows of a page that a new page size makes of loaded and missing ones', () => {
    const {table, queries} = serverTable();
    const load = () => table.appendRows(pageOf(queries().at(-1)!), {total});

    page(table, 'Next');
    load();
    page(table, 'Next');
    load();
    page(table, 'Next');
    table.setState('fail');
    expect(names(table).length).toBe(15);

    // Rows 11 to 15 are on the second page of 10 rows, above the failure of rows 16 to 20: the
    // paginator keeps them on the page
    setPageSize(table, 10);
    expect(queries().at(-1)).toEqual({page: 2, pageSize: 10});
    table.setState('fail');

    expect(range(table)).toBe('11 – 20 of 23');
    expect(message(table)).toBe('Failed');

    const header = table.querySelector<HTMLInputElement>('.bro-header-row input[type="checkbox"]')!;

    expect(header.disabled).toBe(false);
    header.click();
    expect(Array.from(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]')).map(row => row.textContent!.match(/Order \d+/)![0])).toEqual(orders.slice(10, 15).map(({name}) => name));

    // The whole page of the server gives only its missing rows
    retry(table)!.click();
    load();
    expect(names(table)).toEqual(orders.slice(0, 20).map(({name}) => name));

    // The last page, shorter than its size
    page(table, 'Next');
    load();
    expect(names(table)).toEqual(orders.map(({name}) => name));
  });

  it('goes back to the loaded rows by the previous page size', () => {
    const {table} = serverTable();

    setPageSize(table, 20);
    table.setState('fail');
    setPageSize(table, 5);

    expect(names(table)).toEqual(orders.slice(0, 5).map(({name}) => name));
    expect(range(table)).toBe('1 – 5 of 23');
  });
});

describe('the button Retry', () => {
  it('sends the query of a failed sort again: the rows of the previous query are gone', () => {
    const {table, queries} = serverTable();

    table.dispatchEvent(new CustomEvent('bro-action', {detail: {action: 'bro-filters-sort', data: {sortKey: 'name', sortDirection: 'desc'}}}));
    table.setState('fail');
    expect(names(table)).toEqual([]);
    expect(range(table)).toBe('0 of 0');

    retry(table)!.click();
    expect(queries().at(-1)).toEqual(queries()[0]);
    expect(queries().length).toBe(2);

    // An application that adds the rows of a query it knows gives them to a table without rows
    table.appendRows(orders.slice(0, 5), {total});
    expect(names(table).length).toBe(5);
  });

  it('sends the first query of a table that never loaded', () => {
    const {table, queries} = serverTable();

    table.setState('fail');
    retry(table)!.click();

    expect(queries()).toEqual([{page: 1, pageSize: 5}]);
  });

  it('is an option of a local table, whose application loads the rows again', () => {
    expect((({table}) => (table.setState('fail'), retry(table)))(serverTable({server: false}))).toBeNull();

    const {table, actions, queries} = serverTable({server: false, components: {state: {retry: true}}, texts: {state: {retry: 'Try again'}}});

    table.setState('fail');
    expect(retry(table)!.textContent!.trim()).toBe('Try again');

    retry(table)!.click();
    expect(actions.filter(({action}) => action === 'bro-state-retry').length).toBe(1);
    expect(actions.map(({action}) => action)).not.toContain('action');
    expect(queries()).toEqual([]);

    table.replaceRows(orders);
    expect(names(table).length).toBe(total);
  });

  it('is off in the server mode by the config, and in the other states', () => {
    const {table} = serverTable({components: {state: {retry: false}}});

    table.setState('fail');
    expect(retry(table)).toBeNull();

    const other = serverTable().table;

    other.replaceRows([], {total: 0});
    expect(retry(other)).toBeNull();
  });
});
