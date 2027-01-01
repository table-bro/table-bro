import type {BroFilters, BroQuery, BroSortDirection} from '../shared/query';
import type {BroPageChange}                          from './pagination';
import type {BroRow}                                 from './row';
import type {BroTheme, BroUserTheme}                 from './theme';

// The query of the table names its rows too: the row lives in a file of its own, which both import
export type {BroRow};

// The element
/**
 * The <table-bro> element: its methods and its theme. The methods take the rows of the application of type T.
 * @group Element
 */
export interface TableBroHTMLElement extends HTMLElement {
  /** The theme of this table; reflects the theme attribute. null returns the theme from config.theme. */
  theme: BroUserTheme | null;

  /**
   * Creates the table with its columns, its first rows and its config. New columns or a new config need a new table.
   * @param options - the columns, the rows and the config; without rows the table shows its loading state
   */
  configure<T extends object>(options: BroConfigureOptions<T>): void;

  /**
   * Replaces the rows of the table; an empty array shows the empty state.
   * @param rows - the new rows of the application
   * @param options - in the server mode the number of the rows of the query and the state of an empty answer
   */
  replaceRows<T extends object>(rows: T[], options?: BroReplaceRowsOptions): void;

  /**
   * Adds the rows of the next page in the server mode. The local mode adds the rows to its rows and shows them through
   * its filters and sort, on the shown page.
   * @param rows - the rows of the page
   * @param options - the number of the rows of the query on the server
   */
  appendRows<T extends object>(rows: T[], options: BroAppendRowsOptions): void;

  /**
   * Shows a state of the loading of the application. In the server mode 'fail' after a query of a page shows the failure
   * in the place of its rows that are not loaded: the loaded rows and the selection stay, and the paginator goes back to them.
   * @param state - loading without rows, refreshing over the rows, fail, or idle, which ends a refresh
   */
  setState(state: BroTableState): void;

  /**
   * Selects rows of a table with rowSelection in place of its selection; the table finds them by their ids, else by their
   * objects. A row that the server mode has not loaded is left out. An empty array clears the selection, as after an action
   * that keeps the rows in the table.
   * @param rows - the rows of the application to select
   * @since 1.4.0
   */
  selectRows<T extends object>(rows: T[]): void;

  /**
   * Shows a toast in the line of the paginator, as the snackbar of Material: what an action did, with one action, as
   * Undo after a deletion. A new toast takes the place of the shown one.
   * @param toast - the toast, or null to hide the shown one
   * @since 1.4.0
   */
  showToast(toast: BroToast | null): void;

  /**
   * Replaces one row of the application by another in its place: the cells of the row render again, and the row keeps
   * its place until the next sort or filter. An edit that the server refuses goes back by rejectEdit(). When
   * the user has edited the row again meanwhile, only the fields in which the two rows differ change, and the later edits
   * stay. A row that the table does not have changes nothing.
   * @param row - the new row of the application
   * @param previousRow - the row of the application that goes, as row of the bro-row-edit event
   * @since 1.4.0
   */
  updateRow<T extends object>(row: T, previousRow: T): void;

  /**
   * Refuses an edit (bro-row-edit) that the table shows already: the cell takes its previous value back and shows that it
   * has an error, and the message next to the paginator tells it. The user may be in another cell by then: its open editor
   * and the focus stay. The cell opens with the refused value and its error, so the user corrects it and does not type it again.
   * Later edits of the row stay, and a refusal of a value that the user has changed again does nothing.
   * @param edit - the data of the bro-row-edit event
   * @param errors - the messages by the fields of the row, none for an error that belongs to no field
   * @param message - the message next to the paginator, the errors of the fields by default
   * @since 1.4.0
   */
  rejectEdit<T extends object>(edit: BroRowEditData<T>, errors?: Record<string, string>, message?: string): void;

  /**
   * Opens the draft of a new row under the header, as the button of the toolbar with the event bro-row-add-open does.
   * @since 1.4.0
   */
  openRowDraft(): void;

  /**
   * Adds a row in its place, with a message: the table shows its page when that one is before the shown one, or the next one
   * and loaded, and the row opens there after the scroll. A row further on, one outside the loaded rows and one that the
   * filters leave out have the message only. The answer to bro-row-add closes the draft too, and a row from another source
   * keeps a draft that the user still fills. The local mode knows the place of the row by its filters and sort.
   *
   * In the server mode only the server knows it: options.position. Without it the table asks for the shown page again, by
   * the usual query, and the row opens when the answer has it. The rows of the server mode need an id: without it the
   * table asks for the first page again. A row whose id the table has already only changes, without a message.
   * @param row - the saved row of the application, with the fields that the server gave it, as its id
   * @param options - the place of the row in the server mode, and what the table does for a row of another user
   * @since 1.4.0
   */
  addRow<T extends object>(row: T, options?: BroAddRowOptions): void;

  /**
   * Takes a row out of the table, as after the server deleted it: the row closes in its place, and the rows below move
   * up. In the server mode a page that misses a row then asks for it first, by the usual query of the page, and takes only
   * the rows that it does not have from the answer: the row closes with its progress when the next one can come up. The rows of the server mode need an id: without it the table asks for
   * the first page again. A message with the undo tells that the row is gone (bro-row-remove-undo).
   * @param row - the row of the application that the table shows, or another object with its id
   * @param options - undo: false for a row that another user has deleted
   * @since 1.4.0
   */
  removeRow<T extends object>(row: T, options?: BroRemoveRowOptions): void;

  /**
   * Takes several rows out of the table together, as the selected ones: they close at the same time, as removeRow() closes
   * one, with one message for all of them. Its undo opens them in their places again (bro-row-remove-undo).
   * @param rows - the rows of the application that the table shows, or other objects with their ids
   * @param options - undo: false for rows that another user has deleted
   * @since 1.5.0
   */
  removeRows<T extends object>(rows: T[], options?: BroRemoveRowOptions): void;

  /**
   * The state of one row while the application works on it, as while its server deletes it: 'loading' shows the progress
   * under the row, and its cells take no click and no key. removeRow() ends it, or 'idle' after a failed request. The query
   * of a next page of the server mode waits for this end.
   * @param row - the row of the application that the table shows, or another object with its id
   * @param state - 'loading' or 'idle'
   * @param message - the message next to the paginator, as why the server has not deleted the row
   * @since 1.4.0
   */
  setRowState<T extends object>(row: T, state: BroRowState, message?: string): void;

  /**
   * Refuses the draft of a new row (bro-row-add): it stays open with its values, and its cells show the errors. A draft
   * waits for addRow() or rejectRow(), so a failed request ends with rejectRow() too. For a row that did not come from the
   * draft, as from a button of the application, it shows the message only.
   * @param errors - the messages by the fields of the row, none for an error that belongs to no field
   * @param message - the message next to the paginator, the errors of the fields by default
   * @since 1.4.0
   */
  rejectRow(errors?: Record<string, string>, message?: string): void;

  /**
   * Adds a listener of the actions of the table; a listener that takes CustomEvent<BroActionDetail<Order>> gets
   * the columns and the rows of the application of type Order, and one of BroActionDetail<Order, 'edit'> also the data
   * of the actions of the table by their names.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener<T extends object = BroRow, A extends string = string>(type: 'bro-action', listener: (this: TableBroHTMLElement, event: CustomEvent<BroActionDetail<T, A>>) => void, options?: boolean | AddEventListenerOptions): void;
  /**
   * Adds a listener of an event of the table, typed by TableBroHTMLElementEventMap.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener<K extends keyof TableBroHTMLElementEventMap>(type: K, listener: (this: TableBroHTMLElement, event: TableBroHTMLElementEventMap[K]) => void, options?: boolean | AddEventListenerOptions): void;
  /**
   * Adds a listener of any other event.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;

  /**
   * Removes a listener of the actions of the table.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener<T extends object = BroRow, A extends string = string>(type: 'bro-action', listener: (this: TableBroHTMLElement, event: CustomEvent<BroActionDetail<T, A>>) => void, options?: boolean | EventListenerOptions): void;
  /**
   * Removes a listener of an event of the table.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener<K extends keyof TableBroHTMLElementEventMap>(type: K, listener: (this: TableBroHTMLElement, event: TableBroHTMLElementEventMap[K]) => void, options?: boolean | EventListenerOptions): void;
  /**
   * Removes a listener of any other event.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

/**
 * The options of configure(): the columns of the table, its first rows and its config.
 * @group Element
 */
export interface BroConfigureOptions<T extends object = BroRow> {
  /** The columns of the table, in their order. */
  cols: BroCol<T>[];
  /** Without rows the table shows its loading state. */
  rows?: T[];
  /** The config of the table; skin is required. */
  conf: BroConfig<T>;
}

/**
 * The options of replaceRows() in the server mode; the local mode counts its rows and finds its empty state itself.
 * @group Element
 */
export interface BroReplaceRowsOptions {
  /** The number of the rows of the query on the server. */
  total?: number;
  /** The state of an empty answer: 'not-found' for a query with filters. */
  emptyState?: BroEmptyState;
}

/**
 * The state of a table without rows: no data, or no row found by the filters of the query.
 * @group Element
 */
export type BroEmptyState = 'no-data' | 'not-found';

/**
 * The options of appendRows(); the page and the page size are those of the last load intent of the table.
 * @group Element
 */
export interface BroAppendRowsOptions {
  /** The number of the rows of the query on the server. */
  total: number;
}

/**
 * A toast of showToast().
 * @group Element
 * @since 1.4.0
 */
export interface BroToast {
  /** The text of the toast; screen readers say it. */
  text: string;
  /**
   * The action of the toast, as Undo: a text button that hides the toast and sends its eventType as a bro-action
   * event. A toast with an action stays until the user presses it or selects the first row, one without it goes by itself.
   */
  action?: Pick<BroButton, 'buttonTitle' | 'eventType'>;
  /** The time that a toast without an action shows, in ms, 5000 by default. */
  duration?: number;
}

/**
 * The states of setState(): loading without rows, refreshing over the rows, a failure, or idle, which ends a refresh.
 * @group Element
 */
export type BroTableState = 'loading' | 'refreshing' | 'fail' | 'idle';

/**
 * The states of setRowState(): loading while the application works on the row, or idle, which ends it.
 * @group Element
 * @since 1.4.0
 */
export type BroRowState = 'loading' | 'idle';

/**
 * The events of the <table-bro> element.
 * @group Element
 */
export interface TableBroHTMLElementEventMap extends HTMLElementEventMap {
  /** Every action of the table, of its skin and of the custom cells; bubbles from the element of the action. */
  'bro-action': CustomEvent<BroActionDetail>;
  /** The computed theme of the table changed. */
  'bro-theme-change': CustomEvent<BroTheme>;
  /** An error of the table with its stable code; the table shows its fail state. The event bubbles. */
  'bro-error': CustomEvent<BroErrorDetail>;
}

/**
 * detail of the bro-action event: an action of the table with its data, or a custom action of the application, of a cell
 * with its column and row or of a toolbar button without data. A check of a custom action, such as case 'edit' of a switch
 * on action, gives data as BroRowsActionData, which is BroCellActionData with rows; the data of an action of the table is BroActionDataMap[action]. A, the names
 * of the custom actions, as 'edit' | 'delete', or never without them, lets a check of an action of the table narrow its
 * data too: with the default string, a custom action may have any name, and its data stays in the union.
 * @group Events
 */
export type BroActionDetail<T extends object = BroRow, A extends string = string> =
  | {[K in BroTableAction]: {action: K; selector?: string; data: BroActionDataMap<T>[K]}}[BroTableAction]
  | {action: A; selector?: string; data?: BroRowsActionData<T>};

/**
 * The names of the actions of the table and of its skin.
 * @group Events
 */
export type BroTableAction = keyof BroActionDataMap;

/**
 * The data of each action of the table and of its skin, by the name of the action.
 * @group Events
 */
export interface BroActionDataMap<T extends object = BroRow> {
  /** The search line of the toolbar opened. */
  'bro-toolbar-search-open': undefined;
  /** The search line of the toolbar closed. */
  'bro-toolbar-search-close': undefined;
  /** The export item of the More list of the toolbar. */
  'bro-toolbar-more-export': undefined;
  /** The close button of the toolbar of the selection, or Escape in a checkbox: the table clears its selection. */
  'bro-toolbar-selection-close': undefined;
  /** The Select all button of the toolbar of the selection: the table selects the rows of all its pages. */
  'bro-toolbar-selection-all': undefined;
  /** The checkbox of a row, or of the header for the rows of its page: the table changes its selection. */
  'bro-selection-toggle': undefined;
  /**
   * The selection of the table changed: by the user, by selectRows(), by rows that left the table, or by a new render,
   * which starts without a selection, as after configure(). rows are all the selected rows of the application, also those
   * of other pages, in the order of their selection.
   */
  'bro-selection-change': {rows: T[]};
  /** The button Retry of the state of a failure: the server mode sends its query again, a local table leaves it to the application. */
  'bro-state-retry': undefined;
  /** The filters changed: the search of the table, or the filters that the application sends to the table. */
  'bro-filters-filter': BroFilters<T>;
  /** The filters button of the toolbar: the application opens or closes its filter drawer. */
  'bro-filters-toggle': undefined;
  /** The sort of a column changed. */
  'bro-filters-sort': BroColSort<T>;
  /** The load intent of the server mode: the page, the page size, the filters with the search, and the sort. */
  'bro-filters-server-loaded': BroQuery<T>;
  /** The known new width of the table in px. */
  'bro-columns-width': number;
  /** The details button sends no data, a custom cell sends its column and row. */
  'bro-details-toggle': BroCellActionData<T> | undefined;
  /** The loaded part of the server details, 1 at the end. */
  'bro-details-server-loaded': number;
  /** The loading of the server details failed: the row ends its loading closed, and its next opening loads them again. */
  'bro-details-server-failed': undefined;
  /**
   * The paginator asks for a page: the page, from 1, and the page size. The table shows it, and the server mode loads
   * it first by a new load intent when its rows are not loaded.
   */
  'bro-paginator-page': BroPageChange;
  /**
   * A cell was edited, and the table shows the new row: the application saves it, and refuses it by rejectEdit() when its
   * server does. Undo sends the event again, with the rows changed over and undo.
   * @since 1.4.0
   */
  'bro-row-edit': BroRowEditData<T>;
  /**
   * The draft of a new row opens: the event of a button of the toolbar.
   * @since 1.4.0
   */
  'bro-row-add-open': undefined;
  /**
   * The draft of a new row is ready: the application saves it and answers by addRow() or rejectRow().
   * @since 1.4.0
   */
  'bro-row-add': BroRowAddData<T>;
  /**
   * Undo of a row that addRow() added: the application deletes it on its server and calls
   * removeRow(). The local mode took the row out already, the server mode shows it with its progress until then.
   * @since 1.4.0
   */
  'bro-row-add-undo': BroRowAddUndoData<T>;
  /**
   * Undo of the rows that removeRow() or removeRows() took out. The local mode has put them back in their places already.
   * In the server mode the application restores them on its server and calls addRow() for each with its position.
   * @since 1.4.0
   */
  'bro-row-remove-undo': BroRowRemoveUndoData<T>;
}

/**
 * The data of the bro-row-edit event.
 * @group Editing
 * @since 1.4.0
 */
export interface BroRowEditData<T extends object = BroRow> {
  /** The column object of the application. */
  col: BroCol<T>;
  /** The changed fields of the row with their new values: one for a cell with one field. An empty number is null, and so is a field that the undo takes out again. */
  changes: Partial<T>;
  /**
   * The new row object: a copy of the previous one with the changes. The table shows it, and the rows of the application
   * stay as they are: the application takes it into its own rows. The copy keeps the class of the row, but a class with
   * private fields (#field) can not be copied: its rows can not be edited.
   */
  row: T;
  /** The row object before the edit; the table does not change it. */
  previousRow: T;
  /** The edit is the undo of the last one. */
  undo?: boolean;
}

/**
 * The data of the bro-row-add event.
 * @group Editing
 * @since 1.4.0
 */
export interface BroRowAddData<T extends object = BroRow> {
  /** The filters and the sort of the table: the server finds the position of the saved row by them, for addRow(). */
  query: BroRowsQuery<T>;
  /** The fields of the draft with their values. */
  row: Partial<T>;
}

/**
 * The filters and the sort of the shown rows, as in the query of the server mode.
 * @group Editing
 * @since 1.4.0
 */
export type BroRowsQuery<T extends object = BroRow> = Pick<BroQuery<T>, 'filter' | 'sort'>;

/**
 * The options of addRow().
 * @group Editing
 * @since 1.4.0
 */
export interface BroAddRowOptions {
  /**
   * The number of the row, from 1, among all the rows of the server by the filters and the sort of the table. Any number
   * after the loaded rows says that the row is further on, so a server may stop its count there. null for a row that the
   * filters leave out. The local mode does not need it.
   */
  position?: number | null;
  /** false leaves the table on its page, as for a row of another user. true by default. */
  scroll?: boolean;
  /** The number of the rows with the new one. Without it the table counts the new row itself. */
  total?: number;
  /** false shows the message without Undo, as for a row of another user. true by default. */
  undo?: boolean;
}

/**
 * The options of removeRow() and removeRows().
 * @group Editing
 * @since 1.4.0
 */
export interface BroRemoveRowOptions {
  /** false shows the message without Undo, as for a row that another user has deleted. true by default. */
  undo?: boolean;
}

/**
 * The data of the bro-row-remove-undo event.
 * @group Editing
 * @since 1.4.0
 */
export interface BroRowRemoveUndoData<T extends object = BroRow> {
  /** The filters and the sort of the table: the server finds the position of the restored row by them, for addRow(). */
  query: BroRowsQuery<T>;
  /** The row object that the table showed; the first one of removeRows(). */
  row: T;
  /**
   * The row objects of removeRows(), or the one of removeRow().
   * @since 1.5.0
   */
  rows: T[];
}

/**
 * The data of the bro-row-add-undo event.
 * @group Editing
 * @since 1.4.0
 */
export interface BroRowAddUndoData<T extends object = BroRow> {
  /** The row object of addRow(). */
  row: T;
}

/**
 * The data of an action of a custom cell: the column and the row of the cell.
 * @group Events
 */
export interface BroCellActionData<T extends object = BroRow> {
  /** The column object of the application. */
  col: BroCol<T>;
  /** The row object of the application. */
  row: T;
}

/**
 * The data of an action for several rows, of the context menu of a row or of the toolbar of the selection: the column and
 * the row as in the data of a cell, and the rows.
 * @group Events
 * @since 1.4.0
 */
export interface BroRowsActionData<T extends object = BroRow> extends BroCellActionData<T> {
  /**
   * The rows that the action is for; a cell gives none. The context menu of a row gives all the selected ones when its row
   * is one of them, else the row alone. A button of components.toolbarSelection gives the selected rows, without col and row.
   */
  rows?: T[];
}

/**
 * detail of the bro-action event from every source. Table and skin actions carry data;
 * actions of custom cells carry data with the column and the row: BroEventDetail<{col: BroCol, row: BroRow}>.
 */
export interface BroEventDetail<T = unknown> {
  /** The name of the action. */
  action: string;
  /** The tag of the element that sent the action, for the actions of custom cells. */
  selector?: string;
  /** The data of the action. */
  data?: T;
}

/**
 * detail of the bro-error event on the host.
 * @group Events
 */
export interface BroErrorDetail {
  /** The stable code of the error. */
  code: BroErrorCode;
  /** The message of the error, for the log; it may change in any version. */
  message: string;
}

/**
 * Stable codes of the bro-error event: render-failed when a write of the table throws, island-details-missing when
 * a table with rowDetailsIsland renders without the Island Details module, inline-editing-missing when a table with an
 * editor of a column or with rowAdd renders without the Inline Editing module of its skin; the table shows the fail state
 * in these cases. A method of the editing without the module sends inline-editing-missing too, and changes nothing.
 * @group Events
 */
export declare type BroErrorCode = 'render-failed' | 'island-details-missing' | 'inline-editing-missing';

// The columns
/**
 * A column of the table: its title, the field of the row it shows, its sort and its cells.
 * @group Columns and cells
 */
export interface BroCol<T extends object = BroRow> extends BroColSort {
  /** The title of the column in the header. */
  title: string;
  /** The tooltip of the header cell of the column. */
  tooltip?: string;
  /** The field of the row that the column shows, and its key for the class bro-col--<key>. */
  name?: Extract<keyof T, string>;
  /** A class of the header and body cells of the column. */
  className?: string;
  /** The Custom Element of the cells of the column: its tag, or its tag with its attributes and its event. */
  component?: string | BroCustomElementConfig<T>;
  /**
   * The cell values of the column are HTML: the table and the skin cells insert them as markup without sanitizing,
   * so pass only trusted values. Without the flag the values are shown as text.
   */
  html?: boolean;

  /**
   * The editor of the cells of the column: a click, Enter or F2 opens it over the cell. A column without it is read-only.
   * It is one of the ready ones, by its type, or a form of the application, by its component. It needs the module Inline
   * Editing, @table-bro-extended/inline-editing. In a column with html: true the typed text becomes markup too: check it
   * by validate.
   * @since 1.4.0
   */
  editor?: BroCellEditor<T>;
  /**
   * What the empty cell of the column shows in the draft of a new row; the title of a column with an editor by default. A
   * text takes the look of the editor of the column: a tag for tags, an arrow for a select. An object chooses the look by
   * its type, or gives a component of the application. The component of a column without an editor shows for the whole
   * draft, as the avatar of a person. The column is wide enough for it.
   * @since 1.4.0
   */
  placeholder?: string | BroPlaceholder<T>;

  /** The colspan of the body cells of the column. */
  colSpan?: number;

  /**
   * The type of the values. The local sort compares the values of a 'number' column as numbers, also the ones given as
   * text, and the header puts the sort arrow of such a column before its title.
   */
  dataType?: BroColDataType;
  /**
   * The field of the row that the column sorts by. The local sort compares text in the language of the page, without
   * case and with the numbers in it, so 'Item 2' comes before 'Item 10'; empty values come last in both directions.
   */
  sortKey?: Extract<keyof T, string>;
  /**
   * Not read by the table: the field neither sets nor shows an initial sort of the column.
   * The table reports the sort direction in the bro-filters-sort event (BroColSort).
   */
  sortDirection?: BroSortDirection;
}

/**
 * The data of the bro-filters-sort event.
 * @group Columns and cells
 */
export interface BroColSort<T extends object = BroRow> {
  /** The type of the values of the sorted column. */
  dataType?: BroColDataType;
  /** The field of the row that the column sorts by. */
  sortKey?: Extract<keyof T, string>;
  /** The direction of the sort arrow, the one of the sort in BroQuery; undefined after the sort is cleared. */
  sortDirection?: BroSortDirection;
}

/**
 * The type of the values of a column, for the local sort and the place of the sort arrow.
 * @group Columns and cells
 */
export declare type BroColDataType = 'string' | 'number' | 'boolean';

/**
 * The setting of a Custom Element: of the cells of a column (BroCol.component), or of the button of a skin.
 * @group Columns and cells
 */
export interface BroCustomElementConfig<T extends object = BroRow> {
  /** The tag of the element. */
  selector?: string;
  /** The attributes of the element: values, or functions of the column and the row; the table sets them as strings, as they are. */
  attrs?: {
    /** The value of the element; without it the element of a column of a skin takes the value of the field of the row. */
    value?: BroCustomElementValueFn<T>;

    /** Any other attribute of the element, as name or href. */
    [attrName: string]: BroCustomElementValueFn<T> | string | undefined;
  };
  /** The event of the element whose detail the table sends as the action of a bro-action event, with the column and the row. */
  event?: string;
}

/**
 * A function of an attribute of a custom element: its value for the column and the row of the cell. The type of a method,
 * whose parameters TypeScript checks both ways, so a column of the application's rows, as BroCol<Order>, is a BroCol.
 * @group Columns and cells
 */
export declare type BroCustomElementValueFn<T extends object = BroRow> = {valueFn(col: BroCol<T>, row: T): string | number | boolean}['valueFn'];

// The editing
/**
 * An option of a select or of tags.
 * @group Editing
 * @since 1.4.0
 */
export interface BroEditorOption {
  /** The value of the option in the row. */
  value: string | number;
  /** The title of the option, as text; without it the value. */
  title?: string;
}

/**
 * The editor of the cells of a column: a ready one of the skin, or a form of the application.
 * @group Editing
 * @since 1.4.0
 */
export type BroCellEditor<T extends object = BroRow> = BroInputEditor<T> | BroSelectEditor<T> | BroTagsEditor<T> | BroCellForm<T>;

/**
 * The checks of the ready editors, and of the field of the column of a form before the save of a new row.
 * @group Editing
 * @since 1.4.0
 */
export interface BroEditorChecks<T extends object = BroRow> {
  /** An empty value is an error. */
  required?: boolean;
  /**
   * The check of the application: the message of an error, or nothing for a good value. The draft of a new row has only
   * the fields that are filled. The type of a method, whose parameters TypeScript checks both ways.
   */
  validate?: {validate(value: unknown, row: Partial<T>): string | undefined | null}['validate'];
}

/**
 * The ready editor of a text, and of a number in a column with dataType: 'number' or with a number in the row.
 * @group Editing
 * @since 1.4.0
 */
export interface BroInputEditor<T extends object = BroRow> extends BroEditorChecks<T> {
  /** The type of the editor. */
  type: 'input';
  /** A button that copies the value. */
  copy?: boolean;
  /** The digits after the point that a number opens with, as 2 of a price: the text of its cell and of its field are the same. */
  fractionDigits?: number;
}

/**
 * The ready editor of one of the options, a dropdown.
 * @group Editing
 * @since 1.4.0
 */
export interface BroSelectEditor<T extends object = BroRow> extends BroEditorChecks<T> {
  /** The type of the editor. */
  type: 'select';
  /** The options. A string is the value and the title of its option. */
  options: (string | BroEditorOption)[];
}

/**
 * The ready editor of a list of values, as tags.
 * @group Editing
 * @since 1.4.0
 */
export interface BroTagsEditor<T extends object = BroRow> extends BroEditorChecks<T> {
  /** The type of the editor. */
  type: 'tags';
  /** The options to choose from; the user types the tags without them. A string is the value and the title of its option. */
  options?: (string | BroEditorOption)[];
}

/**
 * A form of the application as the editor of a cell: a Custom Element with a form element in it, whose fields, checks and
 * messages are its own. The table gives it the property editor (BroEditor), shows it in the card of the skin, and submits
 * its form element on Enter, on a click outside and before the save of a new row: the form checks itself then and calls
 * save() of its editor, or stays open. A form that the user has not opened checks nothing: required and validate check the
 * field of its column in the draft of a new row, which then marks the cell.
 *
 * V is the value of the form: the fields of the row by default. A form with a value of its own needs both value and changes.
 * @group Editing
 * @since 1.4.0
 */
export interface BroCellForm<T extends object = BroRow, V = unknown> extends BroEditorChecks<T> {
  /** A form has no type of a ready editor. */
  type?: undefined;
  /** The tag of the element with the form. */
  component: string;
  /** The value that the form opens with, from the row or the draft; without it the row itself. */
  value?: {value(row: Partial<T>): V}['value'];
  /** The fields of the row from the value that the form saves; without it the value itself. */
  changes?: {changes(value: V, row: Partial<T>): Partial<T>}['changes'];
  /**
   * The fields of the row that the form changes, the one of the column by default: an error of rejectRow() for any of them
   * marks the cell in the draft of a new row.
   */
  names?: Extract<keyof T, string>[];
  /**
   * Where the card opens: 'over' the value of the cell by default, or 'below' it, for a cell whose text no field has, as a
   * range of prices.
   */
  placement?: 'over' | 'below';
}

/**
 * What the table gives a form of the application, in the property editor of its element.
 *
 * T is the row type of the application, and V the value of the form: the fields of the row by default.
 * @group Editing
 * @since 1.4.0
 */
export interface BroEditor<T extends object = BroRow, V = Partial<T>> {
  /** The value that the form opens with: a copy of the row, or what value() of the column gave. */
  readonly value: V;
  /** A copy of the row, or the fields of the draft of a new row that are filled. */
  readonly row: Partial<T>;
  /** The column of the cell. */
  readonly col: BroCol<T>;
  /** The errors that rejectRow() gave for the draft of a new row, or rejectEdit() for the row, by the names of the fields; else empty. */
  readonly errors: Record<string, string>;

  /**
   * Saves the value and closes the card. The table compares it with the row, so a value may have unchanged fields, up to
   * the whole row: the action bro-row-edit gets the changed ones. The form may call it later too, as after a check on a server.
   * @param value - the value of the form
   */
  save(value: V): void;
  /** Closes the card without its changes. */
  cancel(): void;
}

/**
 * The element of a form of the application (BroCellForm.component).
 * @group Editing
 * @since 1.4.0
 */
export interface BroCellFormElement<T extends object = BroRow, V = Partial<T>> extends HTMLElement {
  /** What the table gives the form, before the element comes into the DOM. */
  editor: BroEditor<T, V>;
}

/**
 * The placeholder of a column in the draft of a new row: a ready one, or a component of the application.
 * @group Editing
 * @since 1.4.0
 */
export type BroPlaceholder<T extends object = BroRow> = BroTextPlaceholder | BroCustomPlaceholder<T>;

/**
 * A ready placeholder, with the look of a ready editor.
 * @group Editing
 * @since 1.4.0
 */
export interface BroTextPlaceholder {
  /** The look: a text, a text with the arrow of a dropdown, or a tag of the component of the column. */
  type: 'input' | 'select' | 'tags';
  /** The text. */
  text: string;
}

/**
 * A component of the application as a placeholder.
 * @group Editing
 * @since 1.4.0
 */
export interface BroCustomPlaceholder<T extends object = BroRow> {
  /** A component has no type of a ready placeholder. */
  type?: undefined;
  /**
   * The Custom Element: its tag, or its tag with its attributes and its event, as BroCol.component. The functions of the
   * attributes get the fields of the draft that are filled, at each change of the draft.
   */
  component: string | BroCustomElementConfig<Partial<T>>;
}

/**
 * The adding of rows.
 * @group Editing
 * @since 1.4.0
 */
export interface BroRowAddConfig {
  /**
   * What the cancel of a filled draft does: 'undo', by default, closes it at once with a message that brings it back;
   * 'dialog' asks first. An empty draft closes at once in both.
   */
  cancel?: 'undo' | 'dialog';
  /**
   * What the dialog of cancel: 'dialog' lies over: 'page', by default, is the modal dialog of Material Design, which
   * takes the whole page until its answer; 'table' puts the dialog and its scrim over the table only, and the page
   * around the table stays in use.
   */
  dialogArea?: BroDialogArea;
}

/**
 * What the dialog before the cancel of a new row lies over: the whole page or the table.
 * @group Editing
 * @since 1.4.0
 */
export declare type BroDialogArea = 'page' | 'table';

// The config
/**
 * The config of a table: its skin, its classes, texts and theme, its data mode and its features. T is the row type of
 * the application, as of the columns of configure(), for the functions of the config that take a column.
 * @group Configuration
 */
export interface BroConfig<T extends object = BroRow> {
  // Skin, classes, texts
  /** The skin of the table; configure() takes no config without it. */
  skin?: BroSkin;
  /**
   * The theme of the table: 'auto' by default, the color scheme of the system; 'light' or 'dark' for a page that keeps
   * one theme. The theme attribute or property of the table wins over it.
   */
  theme?: BroUserTheme;
  /**
   * The settings of the components of the skin. The table puts the config of the application over a copy of the config
   * of the skin, so a config gives only what it changes, at any depth.
   */
  components?: BroDeepPartial<BroSkinComponents>;
  /** The classes of the table: the config of the application changes those of the skin, at any depth. */
  css?: BroDeepPartial<BroConfigCSS>;
  /**
   * The texts of the table in the language of the application: a config gives the ones it changes, by the part of the
   * table, as texts.paginator. The flat fields of 1.1.0 still work and are deprecated.
   */
  texts?: BroTextsConfig;
  /** The shadows of the table and of its regions, on by default; false leaves out the class css.shadow. */
  shadowsEnabled?: boolean;
  /**
   * The nonce of a Content Security Policy without 'unsafe-inline' for styles: the table gives it to the <style>
   * elements of its column widths. The application passes the nonce of its page.
   */
  styleNonce?: string;

  // Data
  /**
   * The server mode: the application loads the rows by the load intent of the table (bro-filters-server-loaded) and
   * gives them by replaceRows() with their total; the table neither filters, sorts nor pages them itself.
   */
  server?: boolean;
  /**
   * The filters of the application in the local mode. The table calls it when a filter has a value, with the rows that
   * its search leaves, and shows the rows that it returns. A cleared filter is undefined, null or an empty string; false
   * and 0 are values.
   */
  filtersTransform?: BroFiltersTransform;

  // Toolbar
  /**
   * false renders the table without its toolbar, with its title, its search and its buttons, as a table in the row
   * details of another table.
   */
  toolbar?: boolean;
  /** The title of the toolbar; without it the toolbar shows no text. */
  toolbarTitle?: string;
  /** The delay of the search after the last key in ms: 100 by default, 400 in the server mode. */
  searchDebounce?: number;

  // Columns
  /**
   * false hides the header of the table, as a table in the row details of another table with the same columns. The
   * header keeps its place in the DOM: the widths and the sort of the columns stay as they are.
   */
  header?: boolean;
  /**
   * false turns off the auto-detected column widths, for an application that knows the widths it needs: the table
   * measures nothing and writes no widths, and the CSS of the application gives every column its width through its
   * class (BroCol.className), for the header and body cells. A long value keeps to the one line of its row and does
   * not widen its column: it shows its first line with an ellipsis; in a column with a width, its whole value shows in the tooltip of the skin.
   */
  autoColumnWidth?: boolean;
  /**
   * The short title of a column: a column may get narrower down to its width, with an ellipsis. The first word of the
   * title by default. The type of a method, whose parameters TypeScript checks both ways, so a config of BroRow serves
   * the columns of Order too.
   */
  shortColumnTitle?: {shortColumnTitle(col: BroCol<T>): string}['shortColumnTitle'];
  /** The column of the row numbers, on by default. */
  rowCounter?: boolean;
  /**
   * The selection of rows, off by default: a column of checkboxes before the other columns, with the checkbox of the page
   * in the header. While rows are selected the toolbar shows their number and the buttons of
   * components.toolbarSelection. The selection is an optional feature of the skin: withRowSelection(). The selection stays
   * through a sort, a search and a page; the server mode needs the id of the rows for it.
   * @since 1.4.0
   */
  rowSelection?: boolean;
  /**
   * The context menu of the rows: a right click on a row opens it, and the button More of the row, in the last column.
   * The menu is an optional feature of the skin: withRowContextMenu(). With rowSelection a right click selects the row,
   * unless it is in the selection. Links, fields and selected text keep the menu of
   * the browser.
   * @since 1.4.0
   */
  rowContextMenu?: BroRowContextMenuConfig<T>;

  // Editing
  /**
   * The adding of rows by the draft under the header. The draft opens by a button of the toolbar with the event
   * bro-row-add-open or by openRowDraft(). It needs the module Inline Editing, @table-bro-extended/inline-editing.
   * @since 1.4.0
   */
  rowAdd?: BroRowAddConfig;

  // Row details
  /**
   * The tag of the Custom Element of the row details; without it the rows have no details. The table measures the
   * height of the details when they open: details opened in a hidden table take the height of a row until their next
   * opening, and a component that renders its content later, after a request, loads from the server (rowDetailsServer).
   */
  rowDetailsComponent?: string;
  /**
   * The row details load from the server: the element of the details gets the attribute server="true" and reports its
   * progress by the bro-details-server-loaded event.
   */
  rowDetailsServer?: boolean;
  /** The progress bar of the row details that load from the server: indeterminate, or determinate by their progress. */
  rowDetailsProgressMode?: BroProgressMode;
  /** Island Details: the open details of a row stand apart from the other rows, with spaces around them. */
  rowDetailsIsland?: boolean;
  /**
   * The motion of the row details: kinetic by default, as the pages move; eased opens and closes them in the time of
   * --bro-details-duration.
   */
  rowDetailsMotion?: 'kinetic' | 'eased';

  // Paginator
  /** The rows on a page, 5 by default. */
  pageSize?: number;
  /**
   * The page sizes that the paginator offers, [5, 10, 15, 20, 25, 50, 100] by default: the ones up to the number of all
   * rows, the first one above it and the current one.
   */
  pageSizeOptions?: number[];

  // States
  /** The other animation of the icon of a state: 'alt' turns it from a smaller angle and keeps its place. */
  stateAnimationEffect?: 'alt';

  // Debug
  /** Debugging: the table logs every update with its reason and phases, every received action, and its warnings. */
  debug?: boolean;
  /**
   * Debugging of the animations: every animation of the table runs six times slower with its real curve, and every
   * ended one is logged with its reason and duration and measured on the Performance timeline of the browser.
   */
  debugAnimation?: boolean;
}

/**
 * The skins of T,B, or the name of a skin of a third party that registerSkin registered.
 * @group Skins
 */
export type BroSkin = 'mat' | 'bs' | 'nv' | (string & {});

/**
 * Every field optional at every depth. Arrays and functions stay whole, as the table replaces them in the config of
 * the skin.
 * @group Configuration
 */
export declare type BroDeepPartial<T> = {
  // infer V makes the check distribute over an optional value, as V | undefined
  [K in keyof T]?: T[K] extends infer V ? (V extends (...args: never[]) => unknown ? V : V extends readonly unknown[] ? V : V extends object ? BroDeepPartial<V> : V) : never;
};

/**
 * The components of a skin: its elements, their settings and their functions, all that the table uses.
 * @group Skins
 */
export interface BroSkinComponents {
  // The components follow the alphabetical order of their names, here and in the configs of the skins: a new one goes to its place
  /** The button element of the skin: the details button, the buttons of the search line and of the filter drawer. */
  button: BroCustomElementConfig & {
    /** The tag of the button element. */
    selector: string;

    /** The icon inside the button, which the details button turns. */
    iconSelector: string;

    /**
     * Sets the attributes of the button of the details button before it renders, as its class, title and icon.
     * @param element - the button element
     * @param value - the title of the button
     */
    beforeRender: (element: Element, value: string) => void;
  };
  /**
   * The checkbox element of the skin, BroCheckbox, for the selection of rows.
   * @since 1.4.0
   */
  checkbox?: {
    /** The tag of the checkbox element. */
    selector: string;

    /** The classes of the checkbox of a vanilla skin. */
    css?: {
      /** The checkbox. */
      input: {
        /** The class of the checkbox. */
        className: string;
      };
    };
  };
  /** The list element of the skin, for the lists of the toolbar. */
  dropdown?: {
    /** The tag of the list element. */
    selector: string;

    /** The classes of the list element. */
    css?: {
      /** The button that opens the list. */
      button: {
        /** The class of the button; the attribute button-class of the element replaces it. */
        className: string;
      };
    };
  };
  /** The filter drawer of the skin. */
  filterDrawer: {
    /**
     * Sets the attributes of the close button of the filter drawer before it renders.
     * @param closeButton - the close button element
     */
    beforeRender?: (closeButton: Element) => void;
  };
  /** The font icons of the skin, for the icons of the states with state.fontIcon. */
  fontIcon?: {
    /**
     * The markup of an icon.
     * @param iconName - the name of the icon, the first item of a state in state.states
     */
    html: (iconName: string) => string;
  };
  /** The paginator element of the skin. */
  paginator: {
    /** The tag of the paginator element. */
    selector: string;

    /** The element takes pageIndex, pageSize, length, pageSizeOptions, disabled and showFirstLastButtons as properties; otherwise as attributes. */
    inputsAsProperties?: boolean;
    /** The element does not apply a new pageIndex after replaceRows, so the table replaces it with a new element. */
    recreateOnReplaceRows?: boolean;

    /** The classes of the list of the page buttons of a vanilla paginator. */
    css?: {
      /** The list of the page buttons. */
      ul?: {
        /** The class of the list. */
        className?: string;

        /** An item of the list. */
        li?: {
          /** The class of an item. */
          className?: string;

          /** The button of an item. */
          a?: {
            /** The class of the button. */
            className?: string;
          };
        };
      };
    };
  };
  /** The progress bar element of the skin, for the loading of the table and of the server details. */
  progressBar: {
    /** The tag of the progress bar element. */
    selector: string;
  };
  /**
   * The menu element of the skin, BroRowContextMenuElement, for the context menu of the rows.
   * @since 1.4.0
   */
  rowContextMenu?: {
    /** The tag of the menu element. */
    selector: string;

    /** The classes of the menu of a vanilla skin. */
    css?: {
      /** The menu. */
      menu: {
        /** The class of the menu. */
        className: string;
      };
      /** An item of the menu. */
      item: {
        /** The class of the item. */
        className: string;
      };
      /** The title of a group of items. */
      header: {
        /** The class of the title. */
        className: string;
      };
      /** The line between the items. */
      divider: {
        /** The class of the line. */
        className: string;
      };
    };

    /**
     * Sets the attributes of the button More of a row before it renders, as its icon.
     * @param button - the button element of the skin
     */
    beforeRender?: (button: Element) => void;
  };
  /** The sort header element of the skin in the header cells. */
  sortHeader: {
    /** The tag of the sort header element. */
    selector: string;

    /** The column title goes into the element as its content, not only into the header-title attribute. */
    titleAsContent?: boolean;
    /** The title inside the element, measured for the column widths. */
    contentSelector: string;

    /**
     * Sets the attributes of the element before it renders.
     * @param element - the sort header element
     * @param value - an empty string: the title of the column is in the attributes of the element
     */
    beforeRender?: (element: Element, value: string) => void;
    /**
     * Runs after the element renders, for example to add a tooltip. It may return a cleanup function:
     * the element calls it when it is removed from the DOM, and runs the callback again if it is connected later.
     * @param element - the sort header element
     * @param value - the tooltip of the column
     */
    afterRender?: (element: Element, value: string) => void | (() => void);
  };
  /** The states of the body: their icons and messages. */
  state: {
    /** The icons of the states are font icons of fontIcon.html. */
    fontIcon?: boolean;

    /** The icons of the states are Lottie animations of lottieHTML, without a message. */
    lottie?: boolean;
    /**
     * The markup of the animation of a state.
     * @param iconSrc - the address of the animation, the first item of a state in states
     */
    lottieHTML?: (iconSrc: string) => string;

    /** The icon and the message of each state. */
    states: BroStates;
    /** The icon and the message of each state in the dark theme; without it the dark theme takes states. */
    statesDark?: BroStates;

    /**
     * The button Retry under the message of a failure. The server mode has it by default: it sends the failed query again
     * in bro-filters-server-loaded. A local table has it with true: the application loads its rows again at the action
     * bro-state-retry.
     * @since 1.4.0
     */
    retry?: boolean;

    /**
     * Sets the attributes of the button Retry of a failure before it renders.
     * @param retryButton - the button element of the skin
     * @since 1.4.0
     */
    beforeRender?: (retryButton: Element) => void;
  };
  /** The switch element of the bootstrap-based skins, for the cells of boolean values. */
  switch?: {
    /** The tag of the switch element. */
    selector: string;

    /** The classes of the switch. */
    css?: {
      /** The container of the switch. */
      div: {
        /** The class of the container. */
        className: string;

        /** The checkbox of the switch. */
        input: {
          /** The class of the checkbox. */
          className: string;
        };
      };
    };
  };
  /** The text element of the skin with an ellipsis, for the cells and the short titles. */
  textEllipsis: {
    /** The tag of the text element. */
    selector: string;

    /**
     * Runs after the element renders, for example to add a tooltip. It may return a cleanup function:
     * the element calls it when it is removed from the DOM, and runs the callback again if it is connected later.
     * @param element - the text element
     * @param value - the text of the element
     */
    afterRender?: (element: Element, value: string) => void | (() => void);
  };
  /**
   * The buttons of the toast of the table, showToast(): the action, as Undo, and the close button. A skin sets
   * their classes and icons here; the application gives the text and the action to showToast().
   * @since 1.4.0
   */
  toast?: {
    /**
     * Sets the attributes of the buttons before they render.
     * @param actionButton - the button element of the action
     * @param closeButton - the close button element, which shows while the toast covers the controls of the paginator of a narrow table
     */
    beforeRender?: (actionButton: Element, closeButton: Element) => void;
  };
  /** The toolbar element of the skin: the bar of the search line and of the filter drawer. */
  toolbar: {
    /** The tag of the toolbar element. */
    selector: string;

    /** The classes of the toolbar of a vanilla skin. */
    css?: {
      /** The bar of the toolbar. */
      nav: {
        /** The class of the bar. */
        className: string;

        /** The content of the bar. */
        div?: {
          /** The class of the content, next to its own class. */
          className?: string;
        };
      };
    };
  };
  /** The main toolbar element of the skin: the title, the search button and the buttons of the application. */
  toolbarMain: {
    /** The tag of the main toolbar element. */
    selector: string;

    /** The classes of the main toolbar of a vanilla skin. */
    css?: {
      /** The title of the toolbar, also the title of the filter drawer. */
      toolbarTitle: {
        /** The class of the title. */
        className: string;
      };
      /** The part of the toolbar with its buttons. */
      navbarCollapse: {
        /** The class of the part. */
        className: string;

        /** The list of the buttons. */
        ul: {
          /** The class of the list. */
          className?: string;

          /** An item of the list. */
          li: {
            /** The class of an item. */
            className: string;

            /** The button of an item. */
            a: {
              /** The class of the button. */
              className: string;
            };
          };
        };
      };
    };

    /**
     * Sets the attributes of the search button before it renders.
     * @param searchButton - the search button element
     * @param value - the word of the button, texts.search
     */
    beforeRender?: (searchButton: Element, value: string) => void;

    /** The buttons and lists of the application in the toolbar. */
    buttons?: (BroButton | BroDropdown)[];
  };
  /** The search line of the toolbar. */
  toolbarSearch: {
    /**
     * Sets the attributes of the back and clear buttons of the search line before they render.
     * @param backButton - the back button element
     * @param clearButton - the clear button element
     */
    beforeRender?: (backButton: Element, clearButton: Element) => void;
  };
  /**
   * The toolbar of the selection, in the main toolbar element of the skin while rows are selected.
   * @since 1.4.0
   */
  toolbarSelection?: {
    /**
     * Sets the attributes of the buttons of a vanilla skin before they render.
     * @param closeButton - the close button element
     * @param selectAllButton - the button that selects the rows of all the pages
     */
    beforeRender?: (closeButton: Element, selectAllButton: Element) => void;

    /**
     * The buttons and lists of the application for the selected rows, as the ones of toolbarMain.buttons: a list, or
     * a function of the selected rows, as (rows: Order[]) => ... for a button of one row alone. The action of a button
     * has the rows in its data.
     */
    buttons?: (BroButton | BroDropdown)[] | {buttons(rows: object[]): (BroButton | BroDropdown)[]}['buttons'];
  };
}

/**
 * A button of the toolbar, and the contract of the button element of a skin, which takes it as attributes.
 * @group Skins
 */
export interface BroButton {
  /**
   * The name of a button without a title, for screen readers: the element gives it to its button. An attribute of its
   * own, not aria-label, which an element without a role must not carry.
   */
  label?: string;
  /** The class of the button inside the element. */
  buttonClassName?: string | null;
  /** The title of the button, as text. */
  buttonTitle: string;
  /** The tooltip of the button. */
  buttonTooltip?: string;
  /** The markup of the icon of the button, of the skin or the application. */
  iconHTML?: string;
  /** A button, by default, or a link of the toolbar. */
  mode?: 'button' | 'link';

  /** The action of the bro-action event the button sends on click. */
  eventType: string;
}

/**
 * A list of the toolbar, and the contract of the list element of a skin.
 * @group Skins
 */
export interface BroDropdown {
  /** The class of the button of the list. */
  buttonClassName?: string | null;
  /** The title of the button of the list, as text. */
  buttonTitle: string;
  /** The tooltip of the button of the list. */
  buttonTooltip?: string;
  /** The markup of the icon of the button of the list. */
  iconHTML?: string;
  /**
   * The name of a list of values for screen readers, as the page sizes of the paginator, from the attribute label: the
   * element names its control by it and by the value that the control shows.
   */
  label?: string;

  /** A select of values, a dropdown menu, or a dropdown menu of a navbar. */
  mode: 'select' | 'dropdown' | 'navbar-dropdown';
  /** The items of the list. */
  options: BroDropdownOption[];
}

/**
 * An item of a list: a value with its title, a divider, or a header.
 * @group Skins
 */
export declare type BroDropdownOption = {
  /** The value of the item, which the list sends when the item is chosen. */
  value?: string;
  /** The markup of the icon of the item. */
  iconHTML?: string;
  /** The title of the item, as text. */
  title?: string;

  /** A divider between the items. */
  divider?: true;

  /** A header of a group of items, as text. */
  header?: string;
};

/**
 * An item of the context menu of a row: an item of a list, whose value is the action that the table sends, with more
 * properties of the menus of Material.
 * @group Configuration
 * @since 1.4.0
 */
export type BroMenuOption = BroDropdownOption & {
  /** The item is grey and cannot be chosen, as Delete without the right to it. */
  disabled?: boolean;
  /** A secondary text at the right edge of the item, as its shortcut ⌘C. It is a hint alone: the table does not listen to the keys. */
  trailingText?: string;
  /** An icon at the right edge of the item, as iconHTML at the left one: a lock, or a link that opens a new tab. */
  trailingIconHTML?: string;
  /**
   * An item that shows a state by a check mark. checkbox is a state of its own, as Pinned; radio is one of a few values of
   * which one is checked, as the department of an employee. Without it the item is a plain command.
   */
  type?: 'checkbox' | 'radio';
  /**
   * Whether the item with a type has its check mark now. The table does not change it: the item sends its value, the
   * application changes its data, and the next menu takes the state from options.
   */
  checked?: boolean;
};

/**
 * What the context menu of a row is for.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroRowContextMenuTarget<T extends object = BroRow> {
  /** The row under the pointer, or of the button More. */
  row: T;
  /**
   * The column under the pointer; the button More has a column of the table itself. It is a BroCol of any row: with the
   * column of T a config for any row would not fit a table of Order.
   */
  col: BroCol;
  /** The rows that the action is for: all the selected ones when the row is one of them, else the row alone. */
  rows: T[];
}

/**
 * The context menu of the rows.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroRowContextMenuConfig<T extends object = BroRow> {
  /**
   * The items: a list, or a function of the row, which the table calls when the menu opens. An item sends its value as
   * a bro-action event with the rows and with the row and the column as data. Without items the browser shows its menu.
   */
  options: BroMenuOption[] | {options(target: BroRowContextMenuTarget<T>): BroMenuOption[]}['options'];
  /**
   * Shows the button More (three dots) in each row, which opens the same menu as a right click, true by default: in the
   * last column, or before a last column of bro-details-button. It is the way to the menu for the keyboard and on an iPhone
   * and an iPad, where a long press does not open it. On Android a long press opens it too.
   */
  moreButton?: boolean;
  /**
   * In a table with rowSelection a right click on a row out of the selection selects this row in place of it, true by
   * default. With false the menu is for this row alone, and the selection stays.
   */
  selectOnRightClick?: boolean;
}

/**
 * The icon and the message of each state of the body: the icon is a symbol, the name of a font icon or an animation.
 * @group Configuration
 */
export interface BroStates {
  /** The table loads its rows. */
  loading: [string, string];
  /** The table has no rows. */
  'no-data': [string, string];
  /** The filters found no row; without it the state shows the icon of no-data with the message No records found. */
  'not-found'?: [string, string];
  /** The loading failed. */
  fail: [string, string];
}

/** The states that the body shows with a message: the keys of the messages in components.state.states of the config. */
export type BroStateName = keyof BroStates;

/**
 * The classes of the table and of its shadows.
 * @group Configuration
 */
export interface BroConfigCSS {
  /** The tables of the header and of the body. */
  table?: {
    /** The class of the tables. */
    className?: string;

    /** The header row group. */
    thead?: {
      /** The class of the header row group. */
      className?: string;

      /** The header row. */
      tr?: {
        /** The class of the header row. */
        className?: string;

        /** A header cell. */
        th?: {
          /** The class of a header cell. */
          className?: string;
        };
      };
    };

    /** The body row group. */
    tbody?: {
      /** The class of the body row group. */
      className?: string;

      /** A body row. */
      tr?: {
        /** The class of a body row. */
        className?: string;

        /** A body cell. */
        td?: {
          /** The class of a body cell. */
          className?: string;
        };
      };
    };
  };

  /** The shadows of the toolbar, the header, the body and the paginator. */
  shadow?: {
    /** The class of the shadows. */
    className?: string;
  };
}

/**
 * The texts of the table: its words and the names of its controls, English by default, as the skins read them. A config
 * gives them by the part of the table, BroTextsConfig. The skin mat takes the texts of its paginator from
 * MatPaginatorIntl of Angular Material, as its applications do.
 * @group Configuration
 */
export interface BroTexts {
  // Core texts
  /** The title of the column of the row numbers. */
  rowCounter: string;
  /** The name of the column of the row numbers for screen readers, whose short title they would read as a word. */
  rowCounterName: string;
  /** What screen readers say when row details load from the server. */
  detailsLoading: string;

  // Skin component texts: filterDrawer
  /** The title of the filter drawer. */
  filters: string;
  /** The name of the close button of the filter drawer. */
  close: string;

  // Skin component texts: paginator
  /** The label of the page sizes of the paginator. */
  itemsPerPage: string;
  /** The name of the next page button. */
  nextPage: string;
  /** The name of the previous page button. */
  previousPage: string;
  /** The name of the first page button. */
  firstPage: string;
  /** The name of the last page button. */
  lastPage: string;
  /** The range of the rows of a page, as 1 – 5 of 20, by the index of the page: as getRangeLabel of MatPaginatorIntl. */
  rangeLabel: (page: number, pageSize: number, length: number) => string;
  /** The name of the paginator, the group of its controls. */
  pagination: string;
  /** The name of the navigation of the paginator of the vanilla skins. */
  pageNavigation: string;
  /** The word of the first page button of the paginator of the vanilla skins. */
  first: string;
  /** The word of the previous page button. */
  previous: string;
  /** The word of the next page button. */
  next: string;
  /** The word of the last page button. */
  last: string;

  // Skin component texts: progressBar
  /** The name of the progress bar of the skins mui, suid, m3-svelte, vuetify, bs and nv. */
  loadingProgress: string;

  // Skin component texts: state
  /** The messages of the states; a state without one takes the message of the skin. */
  states: Partial<Record<keyof BroStates, string>>;

  // Skin component texts: toolbarMain
  /** The search button of the toolbar. */
  search: string;
  /**
   * The words after the title of the search of the toolbar of the skins bs and nv, as visually hidden text, by the title
   * of the toolbar: what it searches. Its link, as Search, gets a descriptive text for screen readers and search engines,
   * Search for Orders, or Search for rows without a title. An empty string that it returns adds no text.
   */
  searchRole: (title: string) => string;
  /**
   * The word after the titles of the buttons of the toolbar of the skins bs and nv, as visually hidden text: their role.
   * Their links, as Filters or Read more, get a descriptive text for search engines, Filters button. A screen reader
   * hears the role button of the link and not the word. An empty word adds no text.
   */
  buttonRole: string;
  /**
   * The word after the title of the menu of the toolbar of the skin bs, as visually hidden text: its role. The link of
   * the menu, as More, gets a descriptive text for screen readers and search engines, More menu. An empty word adds no
   * text.
   */
  menuRole: string;
  /**
   * The words after the titles of the items of the menu of the toolbar of the skin bs, as visually hidden text: their
   * role. Their links, as Print or Learn more, get a descriptive text for screen readers and search engines, Print menu
   * item. An empty string adds no text.
   */
  menuItemRole: string;

  // Skin component texts: toolbarSearch
  /** The placeholder and the name of the field of the search line. */
  searchField: string;
  /** The name of the back button of the search line. */
  back: string;
  /** The name of the clear button of the search line. */
  clear: string;

  // Skin tags texts
  /** A cell of tags without items. */
  noItems: string;
}

/**
 * The texts of the parts of the table that the core renders, which no component of a skin holds: flat at the top level
 * of the texts of a config, named as the options of BroConfig, rowCounter* for the column of the row numbers and
 * rowDetails* for the row details.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroCoreTexts {
  /** The title of the column of the row numbers. */
  rowCounterTitle: string;
  /** The name of the column of the row numbers for screen readers, whose short title they would read as a word. */
  rowCounterLabel: string;
  /** The message of the live region of the table while row details load from the server, for screen readers. */
  rowDetailsLoadingMessage: string;
}

/**
 * The texts of Inline Editing, the editing of the cells and the adding of rows: the group cellEditor of the texts of a
 * config.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroCellEditorTexts {
  /** The button that takes the last change back. */
  undo: string;
  /** The message after an edit, by the title of the column. */
  cellEdited: (title: string) => string;
  /** The message of an edit that the server refused, by the title of the column and the error, which may be empty. */
  cellRejected: (title: string, error: string) => string;
  /** The name of the button that copies the value of a field. */
  copyValue: string;
  /** The name of the button that removes a tag, by its title. */
  removeTag: (title: string) => string;
  /** The message of an empty required field. */
  fieldRequired: string;
  /** The message of a number field whose text is no number. */
  numberInvalid: string;
  /** The title of the toolbar while a draft of a new row is open. */
  rowAddTitle: string;
  /** The button that saves the draft. */
  rowAddSave: string;
  /** The button that cancels the draft. */
  rowAddCancel: string;
  /** The message after a row is added. */
  rowAdded: string;
  /** The message after a row is deleted. */
  rowRemoved: string;
  /**
   * The message after several rows are deleted together, by their number: 2 deleted.
   * @since 1.5.0
   */
  rowsRemoved: (count: number) => string;
  /** The message after a draft is cancelled. */
  rowAddCancelled: string;
  /** The question of the dialog before the cancel of a draft. */
  rowAddQuestion: string;
  /** The button of the dialog that keeps the draft. */
  rowAddKeep: string;
}

/**
 * The names of the checkboxes of the selection for screen readers, components.checkbox of a skin: the group checkbox of
 * the texts of a config.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroCheckboxTexts {
  /** The checkbox of the header, which selects the rows of the page: Select all rows on the page. */
  allLabel: string;
  /**
   * The checkbox of a row, as (row: Order) => `Select order ${row.id}`; Select row by default.
   * @param row - the row of the application
   */
  rowLabel(row: object): string;
}

/**
 * The texts of the filter drawer, components.filterDrawer of a skin: the group filterDrawer of the texts of a config.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroFilterDrawerTexts {
  /** The title of the filter drawer. */
  title: string;
  /** The name of the close button of the filter drawer. */
  close: string;
}

/**
 * The texts of the paginator, components.paginator of a skin: the group paginator of the texts of a config. Its labels
 * have the names of MatPaginatorIntl of Angular Material; the skin mat takes them from its MatPaginatorIntl, as its
 * applications do, and only label from here.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroPaginatorTexts {
  /** The label of the page sizes of the paginator. */
  itemsPerPageLabel: string;
  /** The name of the next page button. */
  nextPageLabel: string;
  /** The name of the previous page button. */
  previousPageLabel: string;
  /** The name of the first page button. */
  firstPageLabel: string;
  /** The name of the last page button. */
  lastPageLabel: string;
  /** The range of the rows of a page, as 1 – 5 of 20, by the index of the page, as in MatPaginatorIntl. */
  getRangeLabel: (page: number, pageSize: number, length: number) => string;
  /** The name of the paginator, the group of its controls. */
  label: string;
  /** The name of the navigation of the paginator of the vanilla skins. */
  navigationLabel: string;
  /** The word of the first page button of the paginator of the vanilla skins. */
  firstText: string;
  /** The word of the previous page button of the paginator of the vanilla skins. */
  previousText: string;
  /** The word of the next page button of the paginator of the vanilla skins. */
  nextText: string;
  /** The word of the last page button of the paginator of the vanilla skins. */
  lastText: string;
}

/**
 * The texts of the progress bar of the skins mui, suid, m3-svelte, vuetify, bs and nv, components.progressBar of a skin:
 * the group progressBar of the texts of a config.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroProgressBarTexts {
  /** The name of the progress bar. */
  label: string;
}

/**
 * The texts of the context menu of a row, components.rowContextMenu of a skin: the group rowContextMenu of the texts of a
 * config.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroRowContextMenuTexts {
  /**
   * The name of the button More of a row and of its menu for screen readers, as (row: Order) => `Actions of ${row.id}`;
   * Row actions by default.
   * @param row - the row of the application
   */
  label(row: object): string;
}

/**
 * The messages of the states by their names, components.state of a skin: the group state of the texts of a config. A
 * state without one takes the message of the skin.
 * @group Configuration
 * @since 1.2.0
 */
export type BroStateTexts = Record<keyof BroStates, string> & {
  /**
   * The title of the button under the message of a failure, components.state.retry; Retry by default.
   * @since 1.4.0
   */
  retry: string;
};

/**
 * The texts of the main line of the toolbar, components.toolbarMain of a skin: the group toolbarMain of the texts of a
 * config.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroToolbarMainTexts {
  /** The search button of the toolbar. */
  search: string;
  /**
   * The words after the title of the search of the toolbar of the skins bs and nv, as visually hidden text, by the title
   * of the toolbar: what it searches. Its link, as Search, gets a descriptive text for screen readers and search engines,
   * Search for Orders, or Search for rows without a title. An empty string that it returns adds no text.
   */
  searchRole: (title: string) => string;
  /**
   * The word after the titles of the buttons of the toolbar of the skins bs and nv, as visually hidden text: their role.
   * Their links, as Filters or Read more, get a descriptive text for search engines, Filters button. A screen reader
   * hears the role button of the link and not the word. An empty word adds no text.
   */
  buttonRole: string;
  /**
   * The word after the title of the menu of the toolbar of the skin bs, as visually hidden text: its role. The link of
   * the menu, as More, gets a descriptive text for screen readers and search engines, More menu. An empty word adds no
   * text.
   */
  menuRole: string;
  /**
   * The words after the titles of the items of the menu of the toolbar of the skin bs, as visually hidden text: their
   * role. Their links, as Print or Learn more, get a descriptive text for screen readers and search engines, Print menu
   * item. An empty string adds no text.
   */
  menuItemRole: string;
}

/**
 * The texts of the search line of the toolbar, components.toolbarSearch of a skin: the group toolbarSearch of the
 * texts of a config.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroToolbarSearchTexts {
  /** The placeholder and the name of the field of the search line. */
  field: string;
  /** The name of the back button of the search line. */
  back: string;
  /** The name of the clear button of the search line. */
  clear: string;
}

/**
 * The texts of the toolbar of the selection, components.toolbarSelection of a skin: the group toolbarSelection of the
 * texts of a config.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroToolbarSelectionTexts {
  /** The title of the toolbar, by the number of the selected rows: 2 selected. */
  title: (count: number) => string;
  /** The name of the close button, which clears the selection. */
  close: string;
  /**
   * The button that selects the rows of all the pages, by their number: Select all 430. It shows while rows
   * are selected.
   */
  all: (total: number) => string;
}

/**
 * The names of the groups of the texts of a config: the components of a skin whose texts they hold, by their keys in
 * BroSkinComponents, as paginator for components.paginator. Pick takes only keys of BroSkinComponents, so a component
 * renamed there fails to compile here. The group cellEditor belongs to the module Inline Editing, whose components are not in the config.
 * @group Configuration
 * @since 1.2.0
 */
export type BroTextGroupName = 'cellEditor' | keyof Pick<BroSkinComponents, 'checkbox' | 'filterDrawer' | 'paginator' | 'progressBar' | 'rowContextMenu' | 'state' | 'toolbarMain' | 'toolbarSearch' | 'toolbarSelection'>;

/**
 * The texts of each part of the table, by the name of its group.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroTextGroupTexts {
  /**
   * The editing of the cells and the adding of rows.
   * @since 1.4.0
   */
  cellEditor: BroCellEditorTexts;
  /**
   * The checkboxes of the selection.
   * @since 1.4.0
   */
  checkbox: BroCheckboxTexts;
  /** The filter drawer. */
  filterDrawer: BroFilterDrawerTexts;
  /** The paginator. */
  paginator: BroPaginatorTexts;
  /** The progress bar. */
  progressBar: BroProgressBarTexts;
  /**
   * The context menu of a row.
   * @since 1.4.0
   */
  rowContextMenu: BroRowContextMenuTexts;
  /** The messages of the states and the button Retry of a failure. */
  state: BroStateTexts;
  /** The main line of the toolbar. */
  toolbarMain: BroToolbarMainTexts;
  /** The search line of the toolbar. */
  toolbarSearch: BroToolbarSearchTexts;
  /**
   * The toolbar of the selection.
   * @since 1.4.0
   */
  toolbarSelection: BroToolbarSelectionTexts;
}

/**
 * The texts of a config by the part of the table: each group gives the texts of its part that the config changes, as
 * {paginator: {nextPageLabel: 'Go to next page'}}.
 * @group Configuration
 * @since 1.2.0
 */
export type BroTextGroups = {[K in BroTextGroupName]?: Partial<BroTextGroupTexts[K]>};

/**
 * The flat fields of the texts of a config of 1.1.0, which have a group or a name of the core since 1.2.0, as search for
 * toolbarMain.search and rowCounter for rowCounterTitle, and noItems, which the tags of a skin take from withTags(). They still work and are deprecated: 2.0 removes them. A
 * field in a group takes the place of its flat field.
 * @group Configuration
 * @since 1.2.0
 */
export interface BroFlatTexts {
  // Core texts
  /** @deprecated Use texts.rowCounterTitle; the flat field is removed in 2.0. */
  rowCounter?: BroTexts['rowCounter'];
  /** @deprecated Use texts.rowCounterLabel; the flat field is removed in 2.0. */
  rowCounterName?: BroTexts['rowCounterName'];
  /** @deprecated Use texts.rowDetailsLoadingMessage; the flat field is removed in 2.0. */
  detailsLoading?: BroTexts['detailsLoading'];

  // Skin component texts: filterDrawer
  /** @deprecated Use texts.filterDrawer.title; the flat field is removed in 2.0. */
  filters?: BroTexts['filters'];
  /** @deprecated Use texts.filterDrawer.close; the flat field is removed in 2.0. */
  close?: BroTexts['close'];

  // Skin component texts: paginator
  /** @deprecated Use texts.paginator.itemsPerPageLabel; the flat field is removed in 2.0. */
  itemsPerPage?: BroTexts['itemsPerPage'];
  /** @deprecated Use texts.paginator.nextPageLabel; the flat field is removed in 2.0. */
  nextPage?: BroTexts['nextPage'];
  /** @deprecated Use texts.paginator.previousPageLabel; the flat field is removed in 2.0. */
  previousPage?: BroTexts['previousPage'];
  /** @deprecated Use texts.paginator.firstPageLabel; the flat field is removed in 2.0. */
  firstPage?: BroTexts['firstPage'];
  /** @deprecated Use texts.paginator.lastPageLabel; the flat field is removed in 2.0. */
  lastPage?: BroTexts['lastPage'];
  /** @deprecated Use texts.paginator.getRangeLabel; the flat field is removed in 2.0. */
  rangeLabel?: BroTexts['rangeLabel'];
  /** @deprecated Use texts.paginator.label; the flat field is removed in 2.0. */
  pagination?: BroTexts['pagination'];
  /** @deprecated Use texts.paginator.navigationLabel; the flat field is removed in 2.0. */
  pageNavigation?: BroTexts['pageNavigation'];
  /** @deprecated Use texts.paginator.firstText; the flat field is removed in 2.0. */
  first?: BroTexts['first'];
  /** @deprecated Use texts.paginator.previousText; the flat field is removed in 2.0. */
  previous?: BroTexts['previous'];
  /** @deprecated Use texts.paginator.nextText; the flat field is removed in 2.0. */
  next?: BroTexts['next'];
  /** @deprecated Use texts.paginator.lastText; the flat field is removed in 2.0. */
  last?: BroTexts['last'];

  // Skin component texts: progressBar
  /** @deprecated Use texts.progressBar.label; the flat field is removed in 2.0. */
  loadingProgress?: BroTexts['loadingProgress'];

  // Skin component texts: state
  /** @deprecated Use texts.state; the flat field is removed in 2.0. */
  states?: BroTexts['states'];

  // Skin component texts: toolbarMain
  /** @deprecated Use texts.toolbarMain.search; the flat field is removed in 2.0. */
  search?: BroTexts['search'];
  /** @deprecated Use texts.toolbarMain.searchRole; the flat field is removed in 2.0. */
  searchRole?: BroTexts['searchRole'];
  /** @deprecated Use texts.toolbarMain.buttonRole; the flat field is removed in 2.0. */
  buttonRole?: BroTexts['buttonRole'];
  /** @deprecated Use texts.toolbarMain.menuRole; the flat field is removed in 2.0. */
  menuRole?: BroTexts['menuRole'];
  /** @deprecated Use texts.toolbarMain.menuItemRole; the flat field is removed in 2.0. */
  menuItemRole?: BroTexts['menuItemRole'];

  // Skin component texts: toolbarSearch
  /** @deprecated Use texts.toolbarSearch.field; the flat field is removed in 2.0. */
  searchField?: BroTexts['searchField'];
  /** @deprecated Use texts.toolbarSearch.back; the flat field is removed in 2.0. */
  back?: BroTexts['back'];
  /** @deprecated Use texts.toolbarSearch.clear; the flat field is removed in 2.0. */
  clear?: BroTexts['clear'];

  // Skin tags texts
  /** @deprecated Use withTags({texts: {empty}}) of the skin; the flat field is removed in 2.0. */
  noItems?: BroTexts['noItems'];
}

/**
 * The texts of a config: the texts of the table that it changes, by their groups, with the texts of the core flat at the
 * top level. The flat fields of 1.1.0 still work and are deprecated.
 * @group Configuration
 * @since 1.2.0
 */
export type BroTextsConfig = Partial<BroCoreTexts> & BroTextGroups & BroFlatTexts;

/**
 * The texts of a table as the core and the skins read them, all of them set: the flat texts of BroTexts, and the texts
 * since 1.4.0 in their groups alone. A new text goes into its group, never into BroTexts.
 * @group Configuration
 * @since 1.4.0
 */
export interface BroResolvedTexts extends BroTexts, Pick<BroTextGroupTexts, 'cellEditor' | 'checkbox' | 'rowContextMenu' | 'toolbarSelection'> {
  /** The button Retry; the messages of the states are in states. */
  state: Pick<BroStateTexts, 'retry'>;
}

/**
 * The filters of the application in the local mode: the rows that the filters leave. The type of a method, whose
 * parameters TypeScript checks both ways, so a function of the application may take its own rows and filters, as Order[].
 * @group Configuration
 */
export type BroFiltersTransform = {filtersTransform(rows: BroRow[], filters: BroFilters): BroRow[]}['filtersTransform'];

/**
 * The mode of a progress bar: indeterminate, or determinate by its value.
 * @group Skins
 */
export declare type BroProgressMode = 'indeterminate' | 'determinate';

/**
 * The config of a skin, which registerSkin registers: its classes, its components and the attribute of its color mode.
 * @group Skins
 */
export interface BroSkinConfig {
  /**
   * The attribute of the color mode of the UI library of the skin, as data-bs-theme of Bootstrap: a table with a theme
   * of its own sets it on its host to 'light' or 'dark', so the components of the library in the table take that mode.
   */
  themeAttribute?: string;
  /** The classes of the table in the skin. */
  css: BroConfigCSS;
  /** The components of the skin. */
  components: BroSkinComponents;
  /**
   * The optional elements of the skin: the function that defines each one, by its tag. A table that uses one of them
   * undefined names the function in the console.
   */
  elements?: Record<string, string>;
  /**
   * Defines the elements of the skin in a registry of custom elements, unless they are defined. The module of a skin of
   * custom elements calls it with the registry of the page; prerenderTableBro() calls it with the registry of the window
   * of the server DOM, which the module of the skin, loaded without a DOM, has not found.
   * @param registry - the registry of the custom elements
   */
  defineElements?: (registry: CustomElementRegistry) => void;
}

/**
 * The config of a table after init: a copy of the config of the skin, the defaults, and the config of the application
 * over them. So it has the components, the classes and the theme attribute of the skin and the defaults of resolveConfig.
 * @group Configuration
 */
export interface BroResolvedConfig extends Omit<BroConfig, 'skin' | 'theme' | 'components' | 'css' | 'texts' | 'shadowsEnabled' | 'toolbarTitle' | 'shortColumnTitle' | 'rowCounter' | 'pageSize' | 'pageSizeOptions'> {
  /** configure() takes no config without a skin. */
  skin: BroSkin;
  /** The theme of the config, 'auto' by default. */
  theme: BroUserTheme;
  /** The attribute of the color mode from the config of the skin: only a skin whose UI library has one gives it. */
  themeAttribute?: string;
  /** The components of the skin with the ones of the config of the application over them. */
  components: BroSkinComponents;
  /** The classes of the skin with the ones of the config of the application over them. */
  css: BroConfigCSS;
  /** The English texts with the ones of the config of the application over them. */
  texts: BroResolvedTexts;
  /** The shadows of the table, true by default. */
  shadowsEnabled: boolean;
  /** The title of the toolbar, an empty string by default. */
  toolbarTitle: string;
  /** The short title of a column, the first word of its title by default. */
  shortColumnTitle: (col: BroCol) => string;
  /** The column of the row numbers, true by default. */
  rowCounter: boolean;
  /** The rows on a page, 5 by default. */
  pageSize: number;
  /** The page sizes of the paginator, [5, 10, 15, 20, 25, 50, 100] by default. */
  pageSizeOptions: number[];
  /**
   * The table renders into a server DOM, as of a prerender (prerenderTableBro): it shows its loading state, measures and
   * animates nothing, and its heights come from the custom properties of the skin in CSS. The elements of the skin render
   * their markup without the scripts of the browser, as the tooltips and the dropdowns of a UI library.
   */
  prerender?: boolean;
}

// The elements of the application: cells and details
/**
 * The element of a cell of the application: the table sets the objects of its column and row.
 * @group Columns and cells
 */
export interface BroCellElement<T extends object = BroRow> {
  /** The row object of the application: functions, dates and nested objects stay as they are. */
  row?: T;
  /** The column object of the application. */
  col?: BroCol<T>;
}

/**
 * An element that gets the config of its table: a cell element or an element of a skin.
 * @group Columns and cells
 */
export interface BroConfiguredElement {
  /** The config of the table; the table sets its config after init, a BroResolvedConfig with the full components. */
  config?: BroConfig;
}

/**
 * The element of the row details of the application: the table sets its row and the state of its server loading.
 * Server details load in the aux row and move into the row of the details when they open, so connectedCallback runs
 * again: the element renders its content once, by a flag of its own.
 * @group Columns and cells
 */
export interface BroRowDetailsElement<T extends object = BroRow> {
  /** The row object of the application. */
  row?: T;
  /**
   * The attribute server that the table sets, as text: 'true' with rowDetailsServer, so the element loads its data and
   * reports the progress by the bro-details-server-loaded event.
   */
  server?: string;
}

// The elements of the skin
/**
 * The sort header element of a skin: the title of a column with the sort arrow.
 * @group Skins
 */
export interface BroSortHeader {
  /** The active sort of the table; the header of another column resets its arrow. The table sets it. */
  activeSort?: BroColSort;

  /** The place of the arrow: before the title for a number column, after it otherwise. */
  arrowPosition: 'before' | 'after';
  /** The type of the values of the column. */
  dataType: string;
  /** The title of the column. */
  headerTitle: string;
  /** The markup of the arrow of the skin. */
  iconHTML?: string;
  /** The key of the sort of the column: its sortKey, else its name. */
  sortId: string;
  /** The tooltip of the column. */
  tooltip: string;
}

/**
 * The menu element of a skin, for the context menu of a row. The table makes it when the menu opens and gives it its
 * properties before it connects; the element opens its menu at once and focuses its first item. It sends the event
 * bro-menu once, when the menu closes: its detail is the value of the chosen item, or null. The table removes the element
 * when the row leaves, and keeps a closed one for the animation of the library until the next menu.
 * @group Skins
 * @since 1.4.0
 */
export interface BroRowContextMenuElement {
  /** The items of the menu. */
  options: BroMenuOption[];
  /** The place of the menu in the window, in px: a point of a right click, without a size, or the box of the button More. */
  anchor: Pick<DOMRect, 'x' | 'y' | 'width' | 'height'>;
  /** The name of the menu for screen readers. */
  label: string;
}

/**
 * The checkbox element of a skin, for the selection of rows. The table gives it its state as attributes, 'true' or
 * 'false'. The element shows a change of the user at once and sends it as the event bro-checkbox, whose detail is
 * whether it is checked; a click on an indeterminate checkbox checks it.
 * @group Skins
 * @since 1.4.0
 */
export interface BroCheckbox {
  /** Whether the checkbox is checked. */
  checked: boolean;
  /** Whether it shows that a part of its rows is selected, in place of checked. */
  indeterminate: boolean;
  /** Whether it takes no changes, as without rows on the page. */
  disabled: boolean;
  /** The name of the checkbox for screen readers. */
  label: string;
}

/**
 * The text element of a skin with an ellipsis.
 * @group Skins
 */
export interface BroTextEllipsis {
  /** The class of the container of the text, from the attribute container-class. */
  containerClassName: string | null;
  /** The text. */
  value: string;
}

/**
 * The progress bar element of a skin.
 * @group Skins
 */
export interface BroProgressBar {
  /** The color of the bar, as a class of the UI library of the skin. */
  color: string;
  /** Indeterminate, or determinate by the value. */
  mode: BroProgressMode;
  /** The value of a determinate bar, in percent. */
  value: string;
}

/**
 * The toolbar element of a skin: the bar that holds the content of the table, as its search line.
 * @group Skins
 */
export interface BroToolbarElement {
  /** The class of the content of the toolbar. */
  contentClassName: string;

  /**
   * Appends nodes to the content of the toolbar.
   * @param nodes - the nodes or texts to append
   */
  appendToolbarContent(...nodes: (Node | string)[]): void;
}

/**
 * The main toolbar element of a skin: a toolbar with the title of the table.
 * @group Skins
 */
export interface BroToolbarMain extends BroToolbarElement {
  /** The title of the toolbar, config.toolbarTitle. */
  toolbarTitle: string;
}

/**
 * What the main toolbar element of a skin takes as the toolbar of the selection. The table makes a second element of
 * components.toolbarMain while rows are selected and gives it these attributes, next to buttons. The element shows then
 * a close button in place of its search. It sends both of its own actions as the event bro-toolbar, like the ones of
 * its buttons: events.toolbarSelectionCloseEvent and events.toolbarSelectionAllEvent.
 * @group Skins
 * @since 1.4.0
 */
export interface BroToolbarSelectionAttributes {
  /** The title in place of toolbarTitle, as 5 selected. It changes with the selected rows; without it the element is the main toolbar. */
  selection: string;
  /**
   * The title of the button that selects all the rows, as Select all 430, with the class bro-toolbar-select-all, by which
   * the table finds the focus in it. The attribute comes, changes and goes while the element stays; without it there is no button.
   */
  'select-all'?: string;
}

/**
 * The paginator element of a skin, with the inputs of the paginator of Angular Material.
 * @group Skins
 */
export interface BroPaginatorElement {
  /** The zero-based page index of the displayed list of items. Defaulted to 0. */
  pageIndex: number;

  /** Number of items to display on a page. By default set to 10. */
  pageSize: number;

  /** The length of the total number of items that are being paginated. Defaulted to 0. */
  length: number;

  /** The set of provided page size options to display to the user. */
  pageSizeOptions: number[];

  /** Whether to show the first/last buttons UI to the user. */
  showFirstLastButtons: boolean;

  /** Whether the paginator is disabled, as while the table loads. */
  disabled: boolean;
}

/**
 * The page event of the paginator element, with zero-based indexes, as the PageEvent of Angular Material.
 * @group Skins
 */
export interface BroPaginatorPageEvent {
  /** The current page index. */
  pageIndex: number;

  /**
   * Index of the page that was selected previously.
   */
  previousPageIndex?: number;

  /** The current page size */
  pageSize: number;

  /** The current total number of items being paged */
  length: number;
}

// The filter drawer
/**
 * The <table-bro-filter-drawer-container> element: a table with a drawer of the filters of the application next to it, outside of it.
 * @group Filter drawer
 */
export interface BroFilterDrawerHTMLElement extends HTMLElement {
  /** Whether the drawer is opened; reflects the opened attribute. */
  opened: boolean;
  /**
   * side, by default: the drawer stands next to the table, and lies over it with a scrim when the table would get
   * narrower than its minimum width; over: the drawer lies over the table always. Reflects the mode attribute.
   */
  mode: 'side' | 'over';
  /**
   * The texts of the drawer, as the texts of its table: its title and the name of its close button, in filterDrawer.
   * Set, they replace the texts of the config of the table, which the drawer takes otherwise.
   * @deprecated Set texts.filterDrawer in the config of the table; the property is removed in 2.0.
   */
  texts?: BroTextsConfig;

  /** Opens a closed drawer and closes an opened one. */
  toggle(): void;

  /**
   * Adds a listener of the actions of the table in the drawer container, which bubble up; a listener that takes
   * CustomEvent<BroActionDetail<Order>> gets the columns and the rows of the application of type Order, and one of
   * BroActionDetail<Order, 'edit'> also the data of the actions of the table by their names.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener<T extends object = BroRow, A extends string = string>(type: 'bro-action', listener: (this: BroFilterDrawerHTMLElement, event: CustomEvent<BroActionDetail<T, A>>) => void, options?: boolean | AddEventListenerOptions): void;
  /**
   * Adds a listener of an event of the drawer, typed by BroFilterDrawerHTMLElementEventMap.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener<K extends keyof BroFilterDrawerHTMLElementEventMap>(type: K, listener: (this: BroFilterDrawerHTMLElement, event: BroFilterDrawerHTMLElementEventMap[K]) => void, options?: boolean | AddEventListenerOptions): void;
  /**
   * Adds a listener of any other event.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of addEventListener of the DOM
   */
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;

  /**
   * Removes a listener of the actions of the table in the drawer container.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener<T extends object = BroRow, A extends string = string>(type: 'bro-action', listener: (this: BroFilterDrawerHTMLElement, event: CustomEvent<BroActionDetail<T, A>>) => void, options?: boolean | EventListenerOptions): void;
  /**
   * Removes a listener of an event of the drawer.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener<K extends keyof BroFilterDrawerHTMLElementEventMap>(type: K, listener: (this: BroFilterDrawerHTMLElement, event: BroFilterDrawerHTMLElementEventMap[K]) => void, options?: boolean | EventListenerOptions): void;
  /**
   * Removes a listener of any other event.
   * @param type - the name of the event
   * @param listener - the listener of the event
   * @param options - the options of removeEventListener of the DOM
   */
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

/**
 * The events of the <table-bro-filter-drawer-container> element: its own, and the actions of its table that bubble up.
 * @group Filter drawer
 */
export interface BroFilterDrawerHTMLElementEventMap extends HTMLElementEventMap {
  /** The drawer opened. */
  'bro-filters-open': CustomEvent<null>;
  /** The drawer closed. */
  'bro-filters-close': CustomEvent<null>;
  /** An action of the table in the drawer container, bubbled up. */
  'bro-action': CustomEvent<BroActionDetail>;
}

declare global {
  interface HTMLElementTagNameMap {
    /** document.createElement('table-bro') and querySelector('table-bro') give the element with its methods. */
    'table-bro': TableBroHTMLElement;
    /** document.createElement('table-bro-filter-drawer-container') gives the element of the filter drawer with its methods. */
    'table-bro-filter-drawer-container': BroFilterDrawerHTMLElement;
  }
}
