import {BroPagination}                                                                    from '../model/pagination';
import {repeatedIds, rowKeys}                                                             from '../model/row-keys';
import {appObject, copyAppObject}                                                         from '../shared/app-objects';
import type {BroRowPlace}                                                                 from '../shared/inline-editing';
import type {BroFilters}                                                                  from '../shared/query';
import {selectors}                                                                        from '../table-bro-selectors';
import type {BroPageChange}                                                               from '../types/pagination';
import type {BroCol, BroColDataType, BroColSort, BroResolvedConfig, BroRow, BroRowsQuery} from '../types/table-bro';
import {BroRowsSearch}                                                                    from '../view/features/filters/rows-search';

/**
 * The table status: loading without rows (the loading state), refreshing over the shown rows, or idle.
 */
export declare type BroTableStatus = 'idle' | 'loading' | 'refreshing';

/**
 * The logical state of an instance: what the table knows about the data and the query.
 * Only the controller writes it; views and models read it through ctx.state.
 */
export interface BroDataState {
  /** The source collection from replaceRows/appendRows. */
  sourceRows: BroRow[] | null | undefined;
  /** The displayed rows: in the local mode they are computed from sourceRows, filter, and sort on every change; none before the first rows and under a state. */
  rows?: BroRow[] | null;
  /** The accumulated filters: the local mode applies them to the rows, the server mode sends them in the load query. */
  filter?: BroFilters;
  /** The sort from the last bro-filters-sort event. */
  sort?: BroColSort;
  /** The page, the page size and the total. The controller replaces the object when the rows are replaced. */
  pagination: BroPagination;
  /** The number of the first row of the page before filtering, formerly `firstRowNumberBeforeFiltering`: after the filter is cleared, the table returns to its page. */
  firstRowBeforeFilter?: number;
  /** Loading, refreshing, or idle; the paginator is disabled while the status is not idle or there are no rows. */
  status: BroTableStatus;
  /** The page and the page size of the last load intent of the server mode: its answer, replaceRows() or appendRows(), takes them and ends the intent. */
  load?: BroLoad;
  /** The page of the server mode that the user asked for while the application still deletes rows: its query follows the deletion. */
  heldPage?: BroPageChange;
  /** The number of the shown rows that the application still works on, as while its server deletes them. */
  heldRows?: number;
  /** What the loaded rows of the server mode have been through since replaceRows(): there after a new or a removed row. */
  shift?: BroRowsShift;
  /**
   * The page of the pagination failed to load in the server mode: the body shows the failure in the place of its rows that
   * are not loaded, and the loaded rows stay in the state.
   */
  failedPage?: true;
  /**
   * The selected rows by their keys (rowKeys), in the order of their selection. A change replaces the map, so the
   * controller tells a new selection by it.
   */
  selection: ReadonlyMap<unknown, BroRow>;
}

/** A load intent of the server mode, until its answer. */
export interface BroLoad {
  /** The page and the page size of its query. */
  page: number;
  pageSize: number;
  /** The page that the table shows once its rows are there, when it is another one than that of the query. */
  to?: {page: number; pageSize: number};
  /** The query asks for more rows of the shown one, as a page does, not for the rows of a new query. */
  more?: boolean;
  /** The query fills a hole of the shown page: the table stays in use without a refresh, and keeps its page. */
  quiet?: boolean;
  /** A row was added or removed after the query was sent: its answer may not know it, so another query follows. */
  again?: boolean;
  /** The rows removed after the query was sent. */
  lag?: number;
  /** A new row that the table does not have came into the page after the query was sent: the answer may not have it. */
  missed?: boolean;
  /**
   * The query looks for new rows whose places the application has not told, among the loaded pages from the first to the last
   * one: its answer brings no other rows.
   */
  find?: {first: number; last: number};
}

/** The loaded rows after a new or a removed one: they are no longer whole pages of the server. */
export interface BroRowsShift {
  /** The rows of the server, from its first one, that the table has for certain: the next query starts after them. */
  served: number;
  /** The ids of the removed rows: an answer that was on its way does not bring them back. */
  readonly removed: Set<unknown>;
}

/**
 * The state of a new table: no rows yet, at the first page.
 * @phase state
 */
export function createTableState(config: BroResolvedConfig): BroDataState {
  return {
    sourceRows: undefined,
    rows: undefined,
    filter: undefined,
    sort: undefined,
    pagination: new BroPagination(config),
    firstRowBeforeFilter: undefined,
    status: 'idle',
    load: undefined,
    selection: new Map()
  };
}

/**
 * What the state phase sees: the state, the columns and the config. It gets no views, no models of ctx.model and no
 * DOM, so a function of this file changes only the state.
 */
export interface BroStateContext {
  readonly state: BroDataState;
  readonly cols: BroCol[];
  readonly config: BroResolvedConfig;
}

/**
 * The state of a change of the filters of the local mode: the rows of the accumulated filters and the sort. The rows
 * start at the first page; the cleared filters bring back the page before the filtering. No rows found keep the page.
 * @phase state
 */
export function filterRows(ctx: BroStateContext, change: BroFilters): void {
  const {state} = ctx;

  // A reset is decided by the accumulated filters, not by this change alone
  const filter = Object.assign({}, state.filter, change);
  // The rows come before any change: an exception of filtersTransform leaves the table as it was
  const rows = deriveRows(ctx, state.sourceRows, filter, state.sort);

  if (!state.firstRowBeforeFilter) {
    state.firstRowBeforeFilter = state.pagination.firstRow();
  }

  state.filter = filter;
  state.rows = rows;

  if (!rows.length) {
    return;
  }

  state.pagination = new BroPagination({pageSize: state.pagination.pageSize});

  if (!hasActiveFilters(state.filter) && state.firstRowBeforeFilter) {
    state.pagination.page = state.pagination.getPageByRowNumber(state.firstRowBeforeFilter);
    delete state.firstRowBeforeFilter;
  }
}

/**
 * The state of a sort of the local mode: the rows of the filters in the new order.
 * @phase state
 */
export function sortRows(ctx: BroStateContext, change: BroColSort<BroRow>): void {
  const rows = deriveRows(ctx, ctx.state.sourceRows, ctx.state.filter, change);

  ctx.state.sort = change;
  ctx.state.rows = rows;
}

/**
 * Displayed rows of the local mode, computed on every change from one source collection:
 * the accumulated filters first, then the sort. Without active filters and sort they are the source array itself.
 * A pure step: it reads only its arguments, so the caller changes the state after it.
 * @phase state
 */
export function deriveRows({cols, config}: BroStateContext, sourceRows: BroRow[] | null | undefined, filter: BroFilters | undefined, sort: BroColSort | undefined): BroRow[] {
  let rows = sourceRows || [];

  if (hasActiveFilters(filter)) {
    rows = new BroRowsSearch(cols).transform(rows, filter);

    if (typeof config.filtersTransform === 'function') {
      // The callback gets the application rows; the rows it returns are mapped back to the table copies
      const tableRows = new Map(rows.map(row => [appObject(row), row]));

      rows = config.filtersTransform(rows.map(appObject), filter)
        .map(row => tableRows.get(row) || copyAppObject(row));
    }

    if (config.rowCounter) {
      rows = rows.map((row, index) => copyAppObject(row, {
        [selectors.rowCounter]: index + 1
      }));
    }
  }

  const {sortKey, sortDirection} = sort || {};

  if (sortDirection && sortKey) {
    const dataType = cols.find(col => (col.sortKey || col.name) === sortKey)?.dataType;
    // Text compares in the language of the page, without case, and with the numbers in it: 'Item 2' before 'Item 10'
    const collator = new Intl.Collator(undefined, {numeric: true, sensitivity: 'accent'});
    const direction = (sortDirection === 'asc') ? 1 : -1;

    rows = [...rows].sort((a: BroRow, b: BroRow) => {
      const aEmpty = isEmptyValue(a[sortKey]);
      const bEmpty = isEmptyValue(b[sortKey]);

      // Empty values come last in both directions
      if (aEmpty || bEmpty) {
        return Number(aEmpty) - Number(bEmpty);
      }

      return direction * compareValues(a[sortKey], b[sortKey], dataType, collator);
    });
  }

  return rows;
}

/**
 * Compares two values of a column for the local sort. A column of the number type compares its values as numbers, also
 * the ones given as text; text compares by the collator; numbers, booleans and dates compare by their values.
 * @param a - the value of the first row
 * @param b - the value of the second row
 * @param dataType - the type of the column
 * @param collator - the comparison of text
 * @phase state
 */
function compareValues(a: unknown, b: unknown, dataType: BroColDataType | undefined, collator: Intl.Collator): number {
  if (dataType === 'number') {
    a = Number(a);
    b = Number(b);
  }

  if (typeof a === 'string' && typeof b === 'string') {
    return collator.compare(a, b);
  }

  // Numbers, booleans and dates compare by their values
  const x = <number>a;
  const y = <number>b;

  return (x < y) ? -1 : (x > y) ? 1 : 0;
}

/**
 * Whether a value is empty: undefined, null or an empty string. An empty filter is cleared, and an empty value of a cell
 * sorts last.
 * @phase state
 */
function isEmptyValue(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

/**
 * Whether a filter has a value. A cleared filter is undefined, null or an empty string; false and 0 are values, which
 * filtersTransform gets.
 * @phase state
 */
export function hasActiveFilters(filter: BroFilters | undefined): filter is BroFilters {
  return !!filter && Object.keys(filter).some(key => !isEmptyValue(filter[key]));
}

/**
 * The state of new rows: an empty array shows the empty state. Rows are copied and numbered, the local mode filters
 * and sorts them, and they start at the first page, in the page size of the last load intent.
 * @phase state
 */
export function acceptRows(ctx: BroStateContext, value: BroRow[], total?: number): void {
  const {state, config} = ctx;

  if (!value.length) {
    keepSelection(ctx, []);

    // The empty result replaces the collection too, so later filters and sorting do not bring back old rows
    state.sourceRows = [];
    state.rows = state.sourceRows;
    state.load = undefined;
    state.failedPage = undefined;
    state.shift = undefined;
    state.heldPage = undefined;
    state.status = 'idle';

    return;
  }

  let sourceRows = copyRows(value);

  if (config.rowCounter) {
    sourceRows = setRowNumbers(sourceRows);
  }

  // Server mode shows the collection as is; local mode applies the current filters and sort to the new rows.
  // The rows come before any change: an exception of filtersTransform leaves the table with its status and rows
  const rows = config.server ? sourceRows : deriveRows(ctx, sourceRows, state.filter, state.sort);

  keepSelection(ctx, sourceRows);

  state.sourceRows = sourceRows;
  state.rows = rows;

  state.pagination = new BroPagination({pageSize: state.load?.pageSize || state.pagination.pageSize});
  // The answer ends the load intent: a later appendRows without a new intent takes the shown page
  state.load = undefined;
  state.failedPage = undefined;
  state.shift = undefined;
  state.heldPage = undefined;

  state.pagination.page = 1;
  state.pagination.total = (!config.server) ? rows.length : total;

  state.status = 'idle';
}

/**
 * The state of a table without rows: undefined is the loading, null the failure.
 * @phase state
 */
export function acceptNoRows(ctx: BroStateContext, kind: 'loading' | 'fail'): void {
  const {state} = ctx;

  state.failedPage = undefined;

  state.sourceRows = (kind === 'loading') ? undefined : null;
  state.rows = state.sourceRows;
  state.status = (kind === 'loading') ? 'loading' : 'idle';
  state.shift = undefined;
  state.heldPage = undefined;

  // No rows, no hole to fill
  if (state.load?.quiet) {
    state.load = undefined;
  }

  // The rows of the server mode may come back by the next answer, the ones of the local mode left with their selection
  keepSelection(ctx, [], ctx.config.server);
}

/**
 * The selection of the table after new rows. A row that is still in the table by its key stays selected, with its new
 * object. The answer of the server to a sort, a search or a page has only a part of the rows: the selected rows that it
 * does not have stay selected by their ids. Any other rows replace the data, so a row that they do not have, as
 * a deleted one, leaves the selection.
 * @param ctx - what the state phase sees
 * @param rows - the new source rows
 * @param part - the rows are a part of the data: the selected rows out of them stay selected
 * @phase state
 */
function keepSelection({state, config}: BroStateContext, rows: BroRow[], part: boolean | undefined = config.server && !!state.load): void {
  if (!state.selection.size) {
    return;
  }

  const keys = rowKeys(rows, undefined, repeatedIds(rows));
  const rowsByKey = new Map(keys.map((key, i) => [key, rows[i]]));

  selectRows({state}, new Map([...state.selection].flatMap(([key, row]): [unknown, BroRow][] => {
    const newRow = rowsByKey.get(key);

    // A row without an id is keyed by its object, which no answer of the server brings again
    return newRow ? [[key, newRow]] : (part && typeof key !== 'object') ? [[key, row]] : [];
  })));
}

/**
 * The state of a selection: the same keys keep the map, so nothing renders and no event tells of them.
 * @param ctx - the state
 * @param selection - the selected rows by their keys
 * @phase state
 */
export function selectRows({state}: Pick<BroStateContext, 'state'>, selection: ReadonlyMap<unknown, BroRow>): void {
  const same = selection.size === state.selection.size && [...selection].every(([key, row]) => {
    const selected = state.selection.get(key);

    return !!selected && appObject(selected) === appObject(row);
  });

  if (!same) {
    state.selection = selection;
  }
}

/**
 * The rows of the table by the rows that the application gives, with their keys: by the id of a row, so an object that
 * the application made anew finds its row, else by the object. A row that is not in the table, as one that the server mode
 * has not loaded, is left out.
 * @param ctx - what the state phase sees
 * @param rows - the rows of the application
 * @phase state
 */
export function findRows({state}: BroStateContext, rows: (BroRow | null | undefined)[]): Map<unknown, BroRow> {
  const sourceRows = state.sourceRows ?? [];
  const keys = rowKeys(sourceRows, undefined, repeatedIds(sourceRows));
  const rowsByKey = new Map(keys.map((key, i) => [key, sourceRows[i]]));

  return new Map(rows.flatMap((row): [unknown, BroRow][] => {
    // The application may give a row that it did not find in its data
    const key = [row?.id, row].find(item => rowsByKey.has(item));

    return key === undefined ? [] : [[key, <BroRow>rowsByKey.get(key)]];
  }));
}

/**
 * The state of the rows of appendRows after the shown ones: their copies, numbered after them, take the page and the
 * page size of the load intent and end its refresh. The local mode shows all the rows through its filters and sort.
 * Returns the copies.
 * @param ctx - what the state phase sees
 * @param rows - the rows of the application from appendRows
 * @param from - the number of the source rows before them
 * @param total - the total of the query from appendRows; the local mode counts its shown rows
 * @param page - the page of the load intent
 * @param pageSize - the page size of the load intent
 * @phase state
 */
export function appendRows(ctx: BroStateContext, rows: BroRow[], from: number, total: number | undefined, page: number, pageSize: number): BroRow[] {
  const {state, config} = ctx;
  // Only a table that shows rows takes more
  const sourceRows = <BroRow[]>state.sourceRows;

  rows = copyRows(rows);

  if (config.rowCounter) {
    rows = setRowNumbers(rows, from);
  }

  // The local mode shows all the rows through its filters and sort; the rows come before any change, as in acceptRows
  const allRows = sourceRows.concat(rows);
  const shownRows = config.server ? allRows : deriveRows(ctx, allRows, state.filter, state.sort);

  if (config.server) {
    const loadedIds = new Set(sourceRows.map(({id}) => id));

    selectLoadedRows(ctx, rows.filter(({id}) => !loadedIds.has(id)));
  }

  sourceRows.push(...rows);
  // Without filters and sort the shown rows are the source array itself
  state.rows = (shownRows === allRows) ? sourceRows : shownRows;

  state.pagination.total = config.server ? total : state.rows.length;

  setPage(ctx, page, pageSize);
  state.load = undefined;

  state.status = 'idle';

  return rows;
}

/**
 * The selection of the server mode with new rows of a page: a row that stayed selected without its page, as through a
 * sort, takes the row of the page once it comes.
 * @param ctx - what the state phase sees
 * @param rows - the rows that the table did not have
 * @phase state
 */
function selectLoadedRows(ctx: BroStateContext, rows: BroRow[]): void {
  const newRows = new Map(rows.map(row => [<unknown>row.id, row]));

  selectRows(ctx, new Map([...ctx.state.selection].map(([key, row]) => [key, newRows.get(key) ?? row])));
}

/**
 * The rows of an answer that follow the loaded ones, as the range [start, end) for slice. A new page size may leave the
 * first rows of a page loaded already: a server that answers with the whole page sends them again, and one that answers
 * with the rows after the loaded ones, or a page without loaded rows, sends only new ones.
 * @param rowsLength - the number of the rows of the answer
 * @param loadedCount - the number of the loaded rows
 * @param page - the page of the load intent
 * @param pageSize - its page size
 * @param total - the number of the rows on the server
 * @phase state
 */
export function getAppendRange(rowsLength: number, loadedCount: number, page: number, pageSize: number, total: number = Infinity): {start: number; end: number} {
  const loadedOnPage = loadedCount - (page - 1) * pageSize;
  const missing = Math.min(page * pageSize, total) - loadedCount;

  return (loadedOnPage > 0 && rowsLength > missing) ? {start: loadedOnPage, end: pageSize} : {start: 0, end: rowsLength};
}

/**
 * The state of a page change: the page and the page size. A failed page gives way to it.
 * @phase state
 */
export function setPage({state}: Pick<BroStateContext, 'state'>, page: number, pageSize: number): void {
  const pagination: BroPagination = state.pagination;

  pagination.page = page;
  pagination.pageSize = pageSize;

  // The load intent of a failed page waits for a retry of that page only; any other one is on its way
  if (state.failedPage) {
    state.load = undefined;
    state.failedPage = undefined;
  }
}

/**
 * The state of a page that failed to load in the server mode: the pagination takes the page, and the rows, their selection
 * and the load intent, which a retry sends again, stay. Any other failure leaves the table without rows (acceptNoRows).
 * @returns whether a page failed
 * @phase state
 */
export function failPage({state}: BroStateContext): boolean {
  const {load, sourceRows} = state;

  if (!load?.more || !sourceRows?.length) {
    return false;
  }

  const {page, pageSize} = load.to ?? load;

  setPage({state}, page, pageSize);
  state.load = load;
  state.failedPage = true;
  state.status = 'idle';

  return true;
}

/**
 * The state of a load intent of the server mode: its page and its page size, which the answer takes, and the refresh.
 * @param ctx - what the state phase sees
 * @param page - the page to load
 * @param pageSize - its page size
 * @param more - the page has more rows of the shown query
 * @phase state
 */
export function requestLoad(ctx: BroStateContext, page: number, pageSize: number, more?: boolean): void {
  ctx.state.load = {page, pageSize, more};
  ctx.state.heldPage = undefined;

  startRefresh(ctx);
}

/**
 * The state of a refresh over the shown rows. A table that refreshes already keeps its status, so a second request
 * does not switch the indicator off, and a table that loads keeps its loading state.
 * @phase state
 */
export function startRefresh({state}: BroStateContext): void {
  if (state.status === 'idle') {
    state.status = 'refreshing';
  }
}

/**
 * The end of a refresh without new rows. A query of a page or of a filter that is on its way, or that waits, keeps it.
 * @phase state
 */
export function endRefresh({state}: BroStateContext): void {
  if (state.status === 'refreshing' && !state.heldPage && (!state.load || state.load.quiet)) {
    state.status = 'idle';
  }
}

/**
 * A new array of shallow row copies: the table adds its service fields (the row number) to the copies,
 * so the application rows stay untouched. Nested values keep their identity; functions and class
 * instances in rows are allowed, which structuredClone rejected. Events, cells, details, and config
 * callbacks get the application rows back through appObject().
 * @phase state
 */
export function copyRows(rows: BroRow[]): BroRow[] {
  return rows.map(row => copyAppObject(row));
}

/**
 * Numbers the rows for the row counter column, from start + 1.
 * @phase state
 */
export function setRowNumbers(rows: BroRow[], start?: number): BroRow[] {
  return rows.map((row, i) => {
    return Object.assign(row, {
      [selectors.rowCounter]: (start || 0) + (i + 1)
    });
  });
}

/**
 * The state of a row of the application in the place of a shown one: the rows keep their order until the next sort or
 * filter. A row that the table does not have changes nothing.
 * @param state - the state of the table
 * @param previousRow - the row object of the application that goes
 * @param row - the row object of the application that comes
 * @phase state
 */
export function replaceRow(state: BroDataState, previousRow: BroRow, row: BroRow): void {
  const replace = (rows: BroRow[]) => rows.map(tableRow => {
    return (appObject(tableRow) === previousRow) ? copyAppObject(row, {[selectors.rowCounter]: tableRow[selectors.rowCounter]}) : tableRow;
  });

  const shared = (state.rows === state.sourceRows);

  state.sourceRows = state.sourceRows && replace(state.sourceRows);
  // Without filters and sort the shown rows are the source array itself
  state.rows = shared ? state.sourceRows : state.rows && replace(state.rows);

  const newRow = state.sourceRows?.find(tableRow => appObject(tableRow) === row);

  if (newRow) {
    // A selected row stays selected with its changes; a row without an id has its object as the key
    selectRows({state}, new Map([...state.selection].map(([key, selected]) => {
      return (appObject(selected) === previousRow) ? [(key === previousRow) ? row : key, newRow] : [key, selected];
    })));
  }
}

/**
 * The filters and the sort of the table, as the query of the server mode has them. A cleared sort leaves no sort in it.
 * @param state - the state of the table
 * @phase state
 */
export function rowsQuery({filter, sort}: BroDataState): BroRowsQuery {
  const {sortDirection, sortKey} = sort ?? {};

  return {
    ...(filter && {filter: {...filter}}),
    ...(sortDirection && sortKey && {sort: {keys: {[sortKey]: {direction: sortDirection}}, order: [sortKey]}})
  };
}

/**
 * The rows with another one at an index.
 * @param rows - the rows
 * @param row - the other row
 * @param index - its index, the first one by default
 * @phase state
 */
function withRow(rows: BroRow[], row: BroRow, index: number = 0): BroRow[] {
  return [...rows.slice(0, index), row, ...rows.slice(index)];
}

/**
 * The number that a new row would have among the shown rows, from 1, or none for a row that they would not have: the filters
 * leave it out, or the server has it after the loaded rows.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @param place - its place
 * @phase state
 */
export function rowNumberOf(ctx: BroStateContext, row: BroRow, {index, position}: BroRowPlace): number | undefined {
  const {filter, pagination, shift, sort, sourceRows} = ctx.state;

  if (!ctx.config.server) {
    const copy = copyAppObject(row);

    return deriveRows(ctx, withRow(sourceRows ?? [], copy, index), filter, sort).findIndex(shown => appObject(shown) === row) + 1 || undefined;
  }

  if (!position || !sourceRows) {
    return undefined;
  }

  const loaded = sourceRows.filter(({id}) => id !== row.id && !shift?.removed.has(id)).length;
  // A table without rows keeps the total of its previous ones
  const total = sourceRows.length ? pagination.total ?? Infinity : 0;

  // The row after the last loaded one joins them only when the server has no other row before it
  return (position <= loaded || (position === loaded + 1 && loaded >= total)) ? position : undefined;
}

/**
 * The state of a new row. In the local mode the filters and the sort give its place among the shown rows, in the server
 * mode the server does: a row that the shown rows do not have changes the total only.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @param page - the page that the table shows then
 * @param place - its place
 * @phase state
 */
export function insertRow(ctx: BroStateContext, row: BroRow, page: number, place: BroRowPlace = {}): void {
  if (ctx.config.server) {
    insertServerRow(ctx, row, place);
  } else {
    acceptRows(ctx, withRow((ctx.state.sourceRows ?? []).map(appObject), row, place.index));
  }

  ctx.state.pagination.page = page;
}

/**
 * The server mode with a new row, which goes after as many rows as the server has before it.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @param place - its place
 * @phase state
 */
function insertServerRow(ctx: BroStateContext, row: BroRow, {position, total}: BroRowPlace): void {
  const {pagination} = ctx.state;
  const sourceRows = ctx.state.sourceRows ?? [];
  const number = rowNumberOf(ctx, row, {position});
  const shift = shiftRows(ctx);
  const {load} = ctx.state;
  // Also a deleted row that has not closed yet comes back as a new one
  const restored = shift.removed.delete(row.id);
  const added = restored || sourceRows.every(({id}) => id !== row.id);
  // A row that has come with its page meanwhile keeps its place without another one
  const rows = sourceRows.filter(({id}) => id !== row.id || (!number && !restored));

  if (number) {
    const next = rows.filter(({id}) => !shift.removed.has(id))[number - 1];

    rows.splice(next ? rows.indexOf(next) : rows.length, 0, copyAppObject(row));
  }

  if (!number && position && load && position <= load.page * load.pageSize) {
    load.missed = true;
  }

  // A table without rows keeps the total of its previous ones
  const previous = sourceRows.length ? pagination.total : 0;

  acceptShiftedRows(ctx, rows, total ?? (previous === undefined ? undefined : previous + (added && position ? 1 : 0)));
}

/**
 * The state without a row: the table keeps its page, or goes to the last one when the row was the only
 * one there.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @phase state
 */
export function removeRow(ctx: BroStateContext, row: BroRow): void {
  const {page} = ctx.state.pagination;

  if (ctx.config.server) {
    removeServerRow(ctx, row);

    return;
  }

  acceptRows(ctx, (ctx.state.sourceRows ?? []).map(appObject).filter(sourceRow => sourceRow !== row));

  const {pagination, rows} = ctx.state;

  pagination.page = Math.max(1, Math.min(page, pagination.getPageByRowNumber(rows?.length ?? 0)));
}

/**
 * The server has deleted a row. The row stays until the page has a row for its place (leavingRows), and leaves the total and
 * the rows that the table counts as loaded at once. It stays selected until then too. A row that is not loaded leaves
 * the total and the selection only.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @phase state
 */
export function leaveRow(ctx: BroStateContext, row: BroRow): void {
  const {pagination, sourceRows} = ctx.state;
  const shift = shiftRows(ctx);

  if (shift.removed.has(row.id)) {
    return;
  }

  shift.removed.add(row.id);

  if (sourceRows?.some(({id}) => id === row.id)) {
    shift.served = Math.max(0, shift.served - 1);
  } else {
    unselectRow(ctx, row);
  }

  if (ctx.state.load) {
    ctx.state.load.lag = (ctx.state.load.lag ?? 0) + 1;
  }

  if (pagination.total !== undefined) {
    pagination.total = Math.max(loadedRows(ctx.state), pagination.total - 1);
  }
}

/**
 * The deleted rows of the server mode that may close now, the first ones first: as many as the page has rows for, or all
 * of them when no query is on its way.
 * @param state - the state of the table
 * @phase state
 */
export function leavingRows(state: BroDataState): BroRow[] {
  const {load, pagination, shift, sourceRows} = state;
  const leaving = (sourceRows ?? []).filter(({id}) => shift?.removed.has(id));
  const spare = (sourceRows?.length ?? 0) - Math.min(pagination.pageEnd, pagination.total ?? Infinity);

  return (load ? leaving.slice(0, Math.max(0, spare)) : leaving).map(appObject);
}

/**
 * Whether the pages of the server may have moved up before the answer to a load, by rows whose deletion the application has
 * not told yet: a row before the answer would be missing, so its page is asked for again after the deletion.
 * @param state - the state of the table
 * @phase state
 */
export function isAnswerEarly({heldRows = 0, load, shift, sourceRows}: BroDataState): boolean {
  return !!heldRows && !!load && load.page > 1 && (load.page - 1) * load.pageSize > (shift?.served ?? sourceRows?.length ?? 0) - heldRows;
}

/**
 * The number of the loaded rows without the deleted ones that have not closed yet.
 * @param state - the state of the table
 * @phase state
 */
export function loadedRows({shift, sourceRows}: BroDataState): number {
  return (sourceRows ?? []).filter(({id}) => !shift?.removed.has(id)).length;
}

/**
 * The selection without a deleted row of the server mode.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @phase state
 */
function unselectRow(ctx: BroStateContext, row: BroRow): void {
  selectRows(ctx, new Map([...ctx.state.selection].filter(([key]) => key !== row.id)));
}

/**
 * The server mode without a deleted row, which closes. The table keeps its page while the server has rows for it, and
 * loads anew without any row.
 * @param ctx - what the state phase sees
 * @param row - the row object of the application
 * @phase state
 */
function removeServerRow(ctx: BroStateContext, row: BroRow): void {
  const {pagination, sourceRows} = ctx.state;
  const rows = (sourceRows ?? []).filter(({id}) => id !== row.id);

  unselectRow(ctx, row);
  acceptShiftedRows(ctx, rows, pagination.total);

  if (!rows.length && pagination.total) {
    acceptNoRows(ctx, 'loading');
  }

  pagination.page = Math.max(1, Math.min(pagination.page, pagination.getPageByRowNumber(pagination.total ?? rows.length)));
}

/**
 * The shift of the loaded rows of the server mode, before one is added or removed. A query on its way may not know the change.
 * @param ctx - what the state phase sees
 * @phase state
 */
function shiftRows({state}: BroStateContext): BroRowsShift {
  if (state.load) {
    state.load.again = true;
  }

  return state.shift ??= {served: state.sourceRows?.length ?? 0, removed: new Set()};
}

/**
 * The loaded rows of the server mode after a new or a removed one; the page, the status and the load intent stay. The
 * rows keep their copies, so their cells do not render again, but for the ones with another number.
 * @param ctx - what the state phase sees
 * @param rows - the copies of the rows in the table
 * @param total - the number of the rows of the query
 * @phase state
 */
function acceptShiftedRows({state, config}: BroStateContext, rows: BroRow[], total: number | undefined): void {
  state.sourceRows = rows;

  if (config.rowCounter) {
    state.sourceRows = rows.map((row, i) => (row[selectors.rowCounter] === i + 1) ? row : copyAppObject(appObject(row), {[selectors.rowCounter]: i + 1}));
  }

  state.rows = state.sourceRows;
  state.pagination.total = total;
}

/**
 * Whether the server has rows for a page that the table has not loaded.
 * @param state - the state of the table
 * @param to - the page and the page size
 * @phase state
 */
export function isPageShort(state: BroDataState, {page, pageSize}: {page: number; pageSize: number} = state.pagination): boolean {
  return loadedRows(state) < Math.min(page * pageSize, state.pagination.total ?? Infinity);
}

/**
 * The state of a load intent after a new or a removed row: the page of the server with the first row that the table does
 * not have. Its answer brings a whole page, of which the table takes the rows it does not have (acceptPage).
 * @param ctx - what the state phase sees
 * @param to - the page that the user asked for; without it the query fills the shown page quietly
 * @param from - the first page to ask for: the one after an answer without new rows
 * @phase state
 */
export function requestFill(ctx: BroStateContext, to?: {page: number; pageSize: number}, from: number = 1): void {
  const {pagination, shift} = ctx.state;
  const {pageSize} = to ?? pagination;
  const last = Math.max(1, Math.ceil((pagination.total ?? Infinity) / pageSize));

  ctx.state.load = {page: Math.min(last, Math.max(from, Math.floor((shift?.served ?? 0) / pageSize) + 1)), pageSize, to, more: !!to, quiet: !to};

  if (to) {
    startRefresh(ctx);
  }
}

/**
 * The state of a load intent whose answer tells the places of new rows: for the shown page first, then for the page in the
 * middle of the loaded ones that are left.
 * @param ctx - what the state phase sees
 * @param to - the page that the user asked for meanwhile
 * @param find - the pages that may have the rows; without them the shown page is asked for
 * @phase state
 */
export function requestFind(ctx: BroStateContext, to?: {page: number; pageSize: number}, find?: {first: number; last: number}): void {
  const {pageSize} = ctx.state.pagination;
  const page = find ? Math.floor((find.first + find.last) / 2) : ctx.state.pagination.page;

  shiftRows(ctx);
  ctx.state.load = {page, pageSize, to, quiet: !to, find: find ?? {first: 1, last: Math.ceil(loadedRows(ctx.state) / pageSize)}};
}

/**
 * The loaded pages that may still have a new row after an answer without it, or none: the first row of the answer tells
 * whether another one came before its page.
 * @param state - the state of the table
 * @param load - the load intent of requestFind()
 * @param answer - the rows of the application
 * @phase state
 */
export function pagesToFind({shift, sourceRows}: BroDataState, {find, page, pageSize}: BroLoad, answer: BroRow[]): {first: number; last: number} | undefined {
  const index = (sourceRows ?? []).filter(({id}) => !shift?.removed.has(id)).findIndex(({id}) => id === answer[0]?.id);
  const before = index >= 0 && index < (page - 1) * pageSize;
  const pages = {first: before ? find?.first ?? 1 : page + 1, last: before ? page - 1 : find?.last ?? 0};

  return pages.first <= pages.last ? pages : undefined;
}

/**
 * The state of a page of the server after a new or a removed row. The rows that the table shows stay as they are, by their
 * ids, with the edits that the server may not have yet; the other ones follow them. Then the page is there, or the next
 * load intent is set: for the rest of the page, or for a change that the answer may not know.
 * @param ctx - what the state phase sees
 * @param answer - the rows of the application
 * @param total - the number of the rows of the query
 * @returns the copies of the new rows, and the table shows the page that the user asked for
 * @phase state
 */
export function acceptPage(ctx: BroStateContext, answer: BroRow[], total: number | undefined): {rows: BroRow[]; arrived: boolean} {
  const {state, config} = ctx;
  const {pagination} = state;
  const shift = <BroRowsShift>state.shift;
  const sourceRows = <BroRow[]>state.sourceRows;
  const load: BroLoad = state.load ?? {page: Math.floor(shift.served / pagination.pageSize) + 1, pageSize: pagination.pageSize, quiet: true};
  const to = load.quiet ? undefined : load.to ?? {page: load.page, pageSize: load.pageSize};

  const known = new Set(sourceRows.map(({id}) => id));
  // The server still had these rows when it answered
  const gone = answer.filter(({id}) => shift.removed.has(id)).length;
  const from = sourceRows.length;
  // A row was removed while the query was on its way, and the pages of the server may have moved up by it: a row before
  // the answer is missing then, so its page comes first, and the rows keep the order of the server
  const gap = !!load.missed || (load.page - 1) * load.pageSize > shift.served;
  let rows = gap ? [] : copyRows(answer.filter(({id}) => !known.has(id) && !shift.removed.has(id)));

  if (config.rowCounter) {
    rows = setRowNumbers(rows, from);
  }

  selectLoadedRows(ctx, rows);

  // Without filters and sort the shown rows are the source array itself
  sourceRows.push(...rows);
  // An answer without its query, as a late one, has a page that the table does not know
  shift.served = (!state.load || gap) ? shift.served : Math.max(shift.served, (load.page - 1) * load.pageSize + answer.length - Math.max(gone, load.lag ?? 0));

  if (!load.again && total !== undefined) {
    pagination.total = Math.max(total - gone, loadedRows(state));
  }

  state.load = undefined;

  const more = answer.length > 0 && load.page * load.pageSize < (pagination.total ?? Infinity);

  if (isPageShort(state, to) && (more || load.again)) {
    requestFill(ctx, to, load.again ? 1 : load.page + 1);

    return {rows, arrived: false};
  }

  if (to) {
    setPage(ctx, Math.max(1, Math.min(to.page, Math.ceil((pagination.total ?? Infinity) / to.pageSize))), to.pageSize);
    state.status = 'idle';
  }

  if (load.again) {
    requestFill(ctx);
  }

  return {rows, arrived: !!to};
}
