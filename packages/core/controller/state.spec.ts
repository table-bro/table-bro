import {describe, expect, it} from 'vitest';

import {appObject}                                                                                                                                                                                                                                  from '../shared/app-objects';
import type {BroFilters, BroSortDirection}                                                                                                                                                                                                          from '../shared/query';
import {selectors}                                                                                                                                                                                                                                  from '../table-bro-selectors';
import type {BroConfig, BroResolvedConfig, BroRow}                                                                                                                                                                                                  from '../types/table-bro';
import {acceptPage, acceptRows, appendRows, type BroStateContext, createTableState, deriveRows, filterRows, getAppendRange, insertRow, isPageShort, leaveRow, leavingRows, removeRow, replaceRow, requestFill, requestLoad, rowNumberOf, rowsQuery} from './state';

/** The rows of the application: five names, four of them with the letter a. */
function appRows(): BroRow[] {
  return ['delta', 'alpha', 'charlie', 'bravo', 'echo'].map((name, i) => ({id: i + 1, name}));
}

/** The state of a local table with pages of two rows; the search looks at the column name. */
function setup(config: Partial<BroResolvedConfig> = {}): BroStateContext {
  const resolved = <BroResolvedConfig>{pageSize: 2, ...config};

  return {state: createTableState(<BroConfig>resolved), cols: [{title: 'Name', name: 'name'}], config: resolved};
}

describe('deriveRows', () => {
  it('gives the source array itself without filters and sort', () => {
    const rows = appRows();

    expect(deriveRows(setup(), rows, undefined, undefined)).toBe(rows);
  });

  it('searches the rows first, then sorts them', () => {
    const names = (rows: BroRow[]) => rows.map(row => row['name']);
    const ctx = setup();

    expect(names(deriveRows(ctx, appRows(), {search: 'A'}, {sortKey: 'name', sortDirection: 'asc'}))).toEqual(['alpha', 'bravo', 'charlie', 'delta']);
    expect(names(deriveRows(ctx, appRows(), {search: 'a'}, {sortKey: 'name', sortDirection: 'desc'}))).toEqual(['delta', 'charlie', 'bravo', 'alpha']);
  });

  it('gives false and 0 to filtersTransform; undefined, null and an empty string are cleared filters', () => {
    const filters: BroFilters[] = [];
    const ctx = setup({
      filtersTransform: (rows: BroRow[], filter: BroFilters) => {
        filters.push(filter);

        return rows;
      }
    });
    const rows = appRows();

    deriveRows(ctx, rows, {inStock: false}, undefined);
    deriveRows(ctx, rows, {priceFrom: 0}, undefined);

    expect(filters).toEqual([{inStock: false}, {priceFrom: 0}]);
    expect(deriveRows(ctx, rows, {inStock: undefined, priceFrom: null, search: ''}, undefined)).toBe(rows);
    expect(filters).toHaveLength(2);
  });
});

describe('the local sort', () => {
  /** The values of the column value after a sort of a local table of the given values. */
  function sorted(values: unknown[], sortDirection: BroSortDirection, dataType?: 'number'): unknown[] {
    const ctx = setup();
    const rows = values.map((value, i) => ({id: i + 1, value}));

    ctx.cols.push({title: 'Value', name: 'value', sortKey: 'value', dataType});

    return deriveRows(ctx, rows, undefined, {sortKey: 'value', sortDirection}).map(row => row['value']);
  }

  it('sorts text without case and with the numbers in it', () => {
    expect(sorted(['item 10', 'Item 2', 'item 1', 'Banana', 'apple'], 'asc')).toEqual(['apple', 'Banana', 'item 1', 'Item 2', 'item 10']);
  });

  it('takes the data type of a column without a sort key by its name', () => {
    const ctx = setup();
    const rows = ['0.5', '0.25'].map((price, i) => ({id: i + 1, price}));

    ctx.cols.push({title: 'Price', name: 'price', dataType: 'number'});

    expect(deriveRows(ctx, rows, undefined, {sortKey: 'price', sortDirection: 'asc'}).map(row => row['price'])).toEqual(['0.25', '0.5']);
  });

  it('sorts a column of numbers given as text as numbers', () => {
    expect(sorted(['10', '9', '100', '9.5'], 'asc', 'number')).toEqual(['9', '9.5', '10', '100']);
  });

  it('puts empty values last in both directions', () => {
    expect(sorted([2, null, 1, '', undefined, 3], 'asc')).toEqual([1, 2, 3, null, '', undefined]);
    expect(sorted([2, null, 1, '', undefined, 3], 'desc')).toEqual([3, 2, 1, null, '', undefined]);
  });
});

describe('acceptRows', () => {
  it('numbers copies of the rows, and the application rows stay untouched', () => {
    const ctx = setup({rowCounter: true});
    const rows = appRows();

    acceptRows(ctx, rows);

    const first = (<BroRow[]>ctx.state.sourceRows)[0];

    expect(first[selectors.rowCounter]).toBe(1);
    expect(selectors.rowCounter in rows[0]).toBe(false);
    expect(appObject(first)).toBe(rows[0]);
  });

  it('applies the filters of the local mode to new rows, from the first page', () => {
    const ctx = setup();

    ctx.state.filter = {search: 'e'};
    ctx.state.pagination.page = 2;

    acceptRows(ctx, appRows());

    expect(ctx.state.rows?.map(row => row['name'])).toEqual(['delta', 'charlie', 'echo']);
    expect(ctx.state.pagination.page).toBe(1);
    expect(ctx.state.pagination.total).toBe(3);
    expect(ctx.state.status).toBe('idle');
  });
});

describe('filterRows', () => {
  it('brings back the page before the filtering when the filters are cleared', () => {
    const ctx = setup();

    acceptRows(ctx, appRows());
    ctx.state.pagination.page = 3;

    filterRows(ctx, {search: 'a'});

    expect(ctx.state.rows?.length).toBe(4);
    expect(ctx.state.pagination.page).toBe(1);

    filterRows(ctx, {search: null});

    expect(ctx.state.rows?.length).toBe(5);
    expect(ctx.state.pagination.page).toBe(3);
  });
});

describe('appendRows', () => {
  it('adds numbered copies after the shown rows and takes the page of the load intent', () => {
    const ctx = setup({rowCounter: true, server: true});
    const more = appRows().slice(0, 2);

    acceptRows(ctx, appRows(), 9);
    ctx.state.status = 'refreshing';

    const added = appendRows(ctx, more, 5, 9, 3, 2);

    expect(added.map(row => row[selectors.rowCounter])).toEqual([6, 7]);
    expect(selectors.rowCounter in more[0]).toBe(false);
    expect(appObject(added[0])).toBe(more[0]);
    expect(ctx.state.rows).toBe(ctx.state.sourceRows);
    expect(ctx.state.rows?.length).toBe(7);
    expect(ctx.state.pagination).toMatchObject({page: 3, pageSize: 2, total: 9});
    expect(ctx.state.status).toBe('idle');
  });

  it('shows all the rows of the local mode through its search and sort', () => {
    const ctx = setup();

    acceptRows(ctx, appRows());
    filterRows(ctx, {search: 'a'});
    ctx.state.sort = {sortKey: 'name', sortDirection: 'desc'};

    appendRows(ctx, [{id: 6, name: 'banana'}, {id: 7, name: 'kilo'}], 5, undefined, 1, 2);

    expect(ctx.state.sourceRows?.length).toBe(7);
    expect(ctx.state.rows?.map(row => row['name'])).toEqual(['delta', 'charlie', 'bravo', 'banana', 'alpha']);
    expect(ctx.state.pagination.total).toBe(5);
  });

  it('ends the load intent with its answer, so a later appendRows takes the shown page', () => {
    const ctx = setup({server: true});

    acceptRows(ctx, appRows(), 9);
    requestLoad(ctx, 2, 2);
    appendRows(ctx, appRows().slice(0, 2), 5, 9, 2, 2);

    expect(ctx.state.load).toBeUndefined();

    requestLoad(ctx, 3, 2);
    acceptRows(ctx, appRows(), 9);

    expect(ctx.state.load).toBeUndefined();
  });
});

describe('getAppendRange', () => {
  it('asks for the rows up to the end of the page, and for none when they are loaded', () => {
    // The first page of a larger size, whose first rows are loaded: the whole page, or only the rows after them
    expect(getAppendRange(20, 5, 1, 20, 23)).toEqual({start: 5, end: 20});
    expect(getAppendRange(15, 5, 1, 20, 23)).toEqual({start: 0, end: 15});
    // The second page of 10 rows with 15 loaded ones, and the last page of a short total
    expect(getAppendRange(10, 15, 2, 10, 23)).toEqual({start: 5, end: 10});
    expect(getAppendRange(8, 15, 2, 10, 18)).toEqual({start: 5, end: 10});
    expect(getAppendRange(3, 15, 2, 10, 18)).toEqual({start: 0, end: 3});
    // A page without loaded rows, also with more rows than the page
    expect(getAppendRange(10, 10, 2, 10)).toEqual({start: 0, end: 10});
    expect(getAppendRange(30, 10, 2, 10)).toEqual({start: 0, end: 30});
    // The page came already
    expect(getAppendRange(10, 20, 2, 10)).toEqual({start: 10, end: 10});
  });
});

describe('the server mode after a new or a removed row', () => {
  /**
   * Rows of the server with ids.
   * @param ids - the ids
   */
  const rowsOf = (...ids: number[]) => ids.map(id => ({id, name: `Row ${id}`}));

  it('asks for the page with the missing row, and takes only the rows that it does not have', () => {
    const ctx = setup({server: true, pageSize: 5});
    const {state} = ctx;

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5, 6, 7, 8, 9, 10), 40);
    state.pagination.page = 2;

    const kept = state.sourceRows![8];

    leaveRow(ctx, {id: 8});
    expect(isPageShort(state)).toBe(true);
    expect(state.pagination).toMatchObject({page: 2, total: 39});
    expect(state.sourceRows).toHaveLength(10);

    requestFill(ctx);
    expect(state.load).toMatchObject({page: 2, pageSize: 5, quiet: true});
    // The deleted row waits for the next one
    expect(leavingRows(state)).toEqual([]);
    expect(state.status).toBe('idle');

    expect(acceptPage(ctx, rowsOf(6, 7, 9, 10, 11), 39).rows.map(({id}) => id)).toEqual([11]);
    expect(leavingRows(state).map(({id}) => id)).toEqual([8]);

    removeRow(ctx, {id: 8});
    expect(state.sourceRows!.map(({id}) => id)).toEqual([1, 2, 3, 4, 5, 6, 7, 9, 10, 11]);
    expect(state.pagination.total).toBe(39);
    expect(appObject(state.sourceRows![7])).toBe(appObject(kept));
    expect(state.load).toBeUndefined();
  });

  it('asks once more after a change that the answer may not know, and leaves the removed rows out', () => {
    const ctx = setup({server: true, pageSize: 5});

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    leaveRow(ctx, {id: 1});
    requestFill(ctx);
    leaveRow(ctx, {id: 6});

    expect(acceptPage(ctx, rowsOf(2, 3, 4, 5, 6), 39).rows).toEqual([]);
    expect(ctx.state.load).toMatchObject({page: 1, quiet: true});
    expect(ctx.state.pagination.total).toBe(38);
  });

  it('keeps a deleted row selected until it closes', () => {
    const ctx = setup({server: true, pageSize: 5});
    const {state} = ctx;
    const [first] = rowsOf(1);

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    state.selection = new Map([[1, first], [30, {id: 30}]]);

    leaveRow(ctx, first);
    expect([...state.selection.keys()]).toEqual([1, 30]);

    removeRow(ctx, first);
    expect([...state.selection.keys()]).toEqual([30]);

    // A row of a page that is not loaded has nothing to wait for
    leaveRow(ctx, {id: 30});
    expect(state.selection.size).toBe(0);
  });

  it('takes no rows after a gap: the page of the missing row comes first', () => {
    const ctx = setup({server: true, pageSize: 5});
    const {state} = ctx;

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    requestLoad(ctx, 2, 5);
    leaveRow(ctx, {id: 2});

    // The server has read the second page after it deleted the row
    expect(acceptPage(ctx, rowsOf(7, 8, 9, 10, 11), 39).rows).toEqual([]);
    expect(state.load).toMatchObject({page: 1, to: {page: 2, pageSize: 5}});

    expect(acceptPage(ctx, rowsOf(1, 3, 4, 5, 6), 39).rows.map(({id}) => id)).toEqual([6]);
    expect(state.load).toMatchObject({page: 2, to: {page: 2, pageSize: 5}});

    expect(acceptPage(ctx, rowsOf(7, 8, 9, 10, 11), 39).rows.map(({id}) => id)).toEqual([7, 8, 9, 10, 11]);
    expect(state.load).toBeUndefined();
    expect(state.pagination).toMatchObject({page: 2, total: 39});
  });

  it('puts a new row in the place of its position, and leaves out one that is further on', () => {
    const ctx = setup({server: true, pageSize: 5});
    const ids = () => ctx.state.sourceRows!.map(({id}) => id);

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    insertRow(ctx, {id: 100}, 1, {position: 3, total: 41});
    expect(ids()).toEqual([1, 2, 100, 3, 4, 5]);

    // The seventh row may have others before it that the table does not know, and null matches no filter
    expect(rowNumberOf(ctx, {id: 101}, {position: 7})).toBeUndefined();
    insertRow(ctx, {id: 101}, 1, {position: 7});
    insertRow(ctx, {id: 102}, 1, {position: null});
    expect(ids()).toEqual([1, 2, 100, 3, 4, 5]);
    expect(ctx.state.pagination.total).toBe(42);
  });

  it('asks again for a page that was on its way when a new row came into it', () => {
    const ctx = setup({server: true, pageSize: 5});
    const {state} = ctx;

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    requestLoad(ctx, 2, 5);
    insertRow(ctx, {id: 100}, 1, {position: 7, total: 41});

    expect(acceptPage(ctx, rowsOf(6, 7, 8, 9, 10), 40).rows).toEqual([]);
    expect(state.load).toMatchObject({page: 2, to: {page: 2, pageSize: 5}});
    expect(acceptPage(ctx, rowsOf(6, 100, 7, 8, 9), 41).rows.map(({id}) => id)).toEqual([6, 100, 7, 8, 9]);
    expect(state.pagination).toMatchObject({page: 2, total: 41});
  });

  it('counts the position without the deleted rows that have not closed, and takes a restored one back', () => {
    const ctx = setup({server: true, pageSize: 5});
    const ids = () => ctx.state.sourceRows!.map(({id}) => id);

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 5);
    leaveRow(ctx, {id: 2});
    insertRow(ctx, {id: 100}, 1, {position: 3});
    expect(ids()).toEqual([1, 2, 3, 100, 4, 5]);

    insertRow(ctx, {id: 2}, 1, {position: 2});
    expect(ids()).toEqual([1, 2, 3, 100, 4, 5]);
    expect([ctx.state.pagination.total, ctx.state.shift!.removed.size]).toEqual([6, 0]);

    // All the rows are loaded: a row after the last one joins them
    insertRow(ctx, {id: 101}, 2, {position: 7});
    expect(ids().at(-1)).toBe(101);
  });

  it('gives the filters and the sort of the query', () => {
    const {state} = setup();

    expect(rowsQuery(state)).toEqual({});
    state.filter = {search: 'an'};
    state.sort = {sortKey: 'name', sortDirection: 'desc'};
    expect(rowsQuery(state)).toEqual({filter: {search: 'an'}, sort: {keys: {name: {direction: 'desc'}}, order: ['name']}});
  });

  it('puts a new row first, and replaceRows() ends the shift', () => {
    const ctx = setup({server: true, pageSize: 5});

    acceptRows(ctx, rowsOf(1, 2, 3, 4, 5), 40);
    insertRow(ctx, {id: 100}, 1, {position: 1});
    expect(ctx.state.sourceRows!.map(({id}) => id)).toEqual([100, 1, 2, 3, 4, 5]);
    expect(ctx.state.pagination.total).toBe(41);

    acceptRows(ctx, rowsOf(1, 2), 2);
    expect(ctx.state.shift).toBeUndefined();
  });
});

describe('the rows of the editing', () => {
  const names = (rows: BroRow[] | undefined) => rows?.map(row => row['name']);

  it('replaces a row in its place among the source rows and the sorted ones', () => {
    const ctx = setup();
    const rows = appRows();

    ctx.state.sort = {sortKey: 'name', sortDirection: 'asc'};
    acceptRows(ctx, rows);
    replaceRow(ctx.state, rows[1], {id: 2, name: 'zulu'});

    expect(names(ctx.state.rows)).toEqual(['zulu', 'bravo', 'charlie', 'delta', 'echo']);
    expect(names(ctx.state.sourceRows)).toEqual(['delta', 'zulu', 'charlie', 'bravo', 'echo']);
    expect(rows[1]['name']).toBe('alpha');
  });

  it('keeps one array for the source and the shown rows without filters and sort', () => {
    const ctx = setup();
    const rows = appRows();

    acceptRows(ctx, rows);
    replaceRow(ctx.state, rows[0], {id: 1, name: 'zulu'});

    expect(ctx.state.rows).toBe(ctx.state.sourceRows);
  });

  it('adds a row first and takes it out again', () => {
    const ctx = setup();
    const row = {id: 6, name: 'foxtrot'};

    acceptRows(ctx, appRows());
    insertRow(ctx, row);

    expect([names(ctx.state.rows)?.[0], ctx.state.pagination.total]).toEqual(['foxtrot', 6]);

    removeRow(ctx, row);

    expect([names(ctx.state.rows)?.[0], ctx.state.pagination.total]).toEqual(['delta', 5]);
  });
});
