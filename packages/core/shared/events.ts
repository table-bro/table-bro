/**
 * The names of the events that the table and its skins dispatch, as actionEvent for bro-action.
 * @group Events
 * @module
 */
export const actionEvent = 'bro-action';

/** The state of a failed loading */
export const stateRetryEvent = 'bro-state-retry';

/** Toolbar */
export const toolbarEvent = 'bro-toolbar';
export const toolbarSearchOpenEvent = 'bro-toolbar-search-open';
export const toolbarSearchCloseEvent = 'bro-toolbar-search-close';
export const toolbarMoreExportEvent = 'bro-toolbar-more-export';
export const toolbarSelectionCloseEvent = 'bro-toolbar-selection-close';
export const toolbarSelectionAllEvent = 'bro-toolbar-selection-all';

/** Filters */
export const filtersFilterEvent = 'bro-filters-filter';
export const filtersToggleEvent = 'bro-filters-toggle';
export const filtersOpenEvent = 'bro-filters-open';
export const filtersCloseEvent = 'bro-filters-close';
export const filtersSortEvent = 'bro-filters-sort';
export const filtersServerLoadedEvent = 'bro-filters-server-loaded';

/** Columns: a known new width of the table in px, such as next to an opened filter drawer */
export const columnsWidthEvent = 'bro-columns-width';

/** Row selection: the checkbox of a row or of the header, and the new selection of the table */
export const selectionToggleEvent = 'bro-selection-toggle';
export const selectionChangeEvent = 'bro-selection-change';

/** Row context menu: the menu element of the skin tells the value of the chosen item, or null */
export const menuEvent = 'bro-menu';

/** Row details */
export const detailsToggleEvent = 'bro-details-toggle';
export const detailsServerLoadedEvent = 'bro-details-server-loaded';
export const detailsServerFailedEvent = 'bro-details-server-failed';

/** Paginator */
export const paginatorPageEvent = 'bro-paginator-page';

/** Editing */
export const rowEditEvent = 'bro-row-edit';
export const rowAddOpenEvent = 'bro-row-add-open';
export const rowAddEvent = 'bro-row-add';
export const rowAddUndoEvent = 'bro-row-add-undo';
export const rowRemoveUndoEvent = 'bro-row-remove-undo';

export const themeChangeEvent = 'bro-theme-change';

/** An error of the table for the application; detail is BroErrorDetail. */
export const errorEvent = 'bro-error';
