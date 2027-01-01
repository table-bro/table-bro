import type {BroAddRowOptions, BroCol, BroRemoveRowOptions, BroResolvedConfig, BroRow, BroRowEditData, BroRowsQuery, BroRowState} from '../types/table-bro';
import type {BroAnimateParams}                                                                                                    from '../view/shared/animation';
import type {BroDom}                                                                                                              from './dom';
import type {BroFrame, BroUpdater}                                                                                                from './frame';

/** The place of a new row. */
export interface BroRowPlace {
  /** The local mode: its index among the rows of the application, the first one by default. */
  index?: number;
  /** The server mode: its number among all the rows of the server, from 1; null for a row that the filters leave out. */
  position?: number | null;
  /** The server mode: the number of all the rows with it. */
  total?: number;
}

/**
 * A row of the body as Inline Editing reads it: the members of the slot of the row (BroRowSlot) that the module needs,
 * without the table behind it.
 */
export interface BroEditingRow {
  /** The position of the row in the displayed rows, from 1. */
  readonly number: number;
  /** The copy of the row that the table shows; appObject() of the table gives the row object of the application. */
  readonly row: BroRow;
  /** The row of the body table. */
  readonly tr: HTMLElement;
  /** The row of the details in the body table, while the details are in the table. */
  readonly detailsTr: HTMLElement | null;
  /** The height that the details take in the table as drawn now, in px. */
  readonly drawnDetailsHeight: number;
  /** The details are open or opening. */
  readonly open: boolean;
  /** The element of the server details while they load. */
  readonly loadingDetails: HTMLElement | null;
}

/** A toast of Inline Editing in the line of the paginator. */
export interface BroEditingToast {
  /** The text; screen readers say it. */
  text: string;
  /** The action, as Undo: its button hides the toast first. */
  action?: {
    /** The title of the button. */
    buttonTitle: string;
    /** The press of the button. */
    onClick(): void;
  };
  /**
   * The time that the toast shows, in ms, which waits while the pointer or the focus is in it. Without it the toast stays
   * until the user closes it or another one comes, as one that tells what is wrong.
   */
  duration?: number;
}

/** A column of the table as Inline Editing reads it. */
export interface BroEditingColumn {
  /** The column of the table, with its editor. */
  readonly col: BroCol;
  /** The key of the column, unique within the table. */
  readonly key: string;
}

/**
 * Inline Editing of one table, as the controller of the table calls it: only the signatures. The module
 * @table-bro-extended/inline-editing implements and describes them. A member that a later 1.x adds is optional, and the
 * core calls it only when the module has it: an older module works with a newer core.
 */
export interface BroInlineEditing {
  /** The table has rendered its regions: the module listens to the cells. */
  mounted(): void;
  /**
   * The table is about to write a change: a row that still opens or closes ends its motion.
   * @param keepsMotion - the change leaves the shown rows in their places, so the motion goes on
   */
  changing(keepsMotion: boolean): void;
  /** The table has written a change: an open editor follows its cell into a body that was rendered anew. */
  changed(): void;
  /** The server mode asks for a page or gets one: the new rows that wait for a motion join the table first, as its total counts them. */
  rowsLoading(): void;
  /** The server mode has got the rows that the page missed for the deleted ones, or gets none: the deleted rows close. */
  rowsLoaded(): void;
  /**
   * The answer to the query of findRows(), or none when the query has failed.
   * @param answer - the rows of the page
   * @param start - the number of the rows before the page
   * @param total - the number of the rows of the query
   * @param last - no other loaded page may have the rows
   * @returns the module looks for more rows in the other pages
   */
  rowsFound(answer: BroRow[], start: number, total: number | undefined, last: boolean): boolean;
  /** A sort, a filter, a page or details move the cells: the open editor goes. */
  rowsChanging(): void;
  /**
   * The application gives other rows or a state by replaceRows() or setState(): the open editor goes, and so does the undo
   * of a change of a row that the table has no more.
   */
  rowsReplacing(): void;

  /**
   * The body of the public updateRow().
   * @param row - the row object of the application that comes
   * @param previousRow - the row object of the application that the table shows
   */
  updateRow(row: BroRow, previousRow: BroRow): void;
  /**
   * The body of the public rejectEdit().
   * @param edit - the data of the event of the edit
   * @param errors - the messages by the fields of the row
   * @param message - the message of the table, instead of the errors of the fields
   */
  rejectEdit(edit: BroRowEditData, errors: Record<string, string>, message?: string): void;
  /** The body of the public openRowDraft(), and of the event bro-row-add-open of a button of the toolbar. */
  openRowDraft(): void;
  /**
   * The body of the public addRow().
   * @param row - the row object of the application
   * @param options - its place in the server mode, the scroll and the undo
   */
  addRow(row: BroRow, options: BroAddRowOptions): void;
  /**
   * The body of the public removeRow().
   * @param row - the row object of the application
   * @param options - the undo
   */
  removeRow(row: BroRow, options: BroRemoveRowOptions): void;
  /**
   * The body of the public removeRows().
   * @param rows - the row objects of the application
   * @param options - the undo
   */
  removeRows(rows: BroRow[], options: BroRemoveRowOptions): void;
  /**
   * The body of the public setRowState().
   * @param row - the row object of the application
   * @param state - the progress under the row, or its end
   * @param message - the message next to the paginator
   */
  setRowState(row: BroRow, state: BroRowState, message?: string): void;
  /**
   * The body of the public rejectRow().
   * @param errors - the messages by the fields of the row
   * @param message - the message of the table, instead of the errors of the fields
   */
  rejectRow(errors: Record<string, string>, message?: string): void;
}

/**
 * What a table gives Inline Editing: its rows and columns, the elements around them, the motion, and the changes of its
 * rows. The type is written out, so the public types show the contract and not the context of the table behind it.
 */
export interface BroInlineEditingTable {
  /** The config of the table, with its texts. */
  readonly config: BroResolvedConfig;
  /** The columns in their order, the service column of the row numbers included. */
  readonly columns: readonly BroEditingColumn[];
  /** The element of the table: the module appends its overlays to it and sends its actions from it. */
  readonly host: HTMLElement;
  /** Creates the nodes of the module in the document of the host. */
  readonly dom: BroDom;
  /** The lifecycle of the current connection: the listeners of the module end with it. */
  readonly signal: AbortSignal;
  /** The row height and the motion of the eased details of the skin, in px and ms. */
  readonly styles: Readonly<{
    /** The height of a body row, without its details. */
    rowHeight: number;
    /** The duration of the eased details. */
    detailsDuration: number;
    /** The curve of the eased details. */
    detailsEasing: (x: number) => number;
  }>;

  /** The table shows its rows, or that it has none: it neither loads nor failed. */
  idle(): boolean;
  /** The rows of the body by their positions: the row number n at n - 1; none while the body shows a state. */
  rows(): readonly BroEditingRow[];
  /**
   * The table can add or remove the row itself: always in the local mode, and in the server mode while it shows rows that
   * all have an id, by which it knows them in the answers of the server.
   * @param row - the row object of the application
   */
  holds(row: BroRow): boolean;
  /** The shown page: its number, and its place among the row numbers. The last page may have fewer rows than its place. */
  page(): {
    /** The number of the page, from 1. */
    number: number;
    /** The number of the row before the page. */
    start: number;
    /** The number of the last row that the page has room for. */
    end: number;
    /** The number of the rows of all the pages, when the table knows it. */
    total?: number;
  };
  /**
   * The object of the application behind a row or a column that the table copied.
   * @param object - a row or a column of the table
   */
  appObject<T extends object>(object: T): T;

  /** The container of the header and of the body; the draft of a new row lies in it too. */
  tableContainer(): HTMLElement;
  /** The container of the header. */
  headerContainer(): HTMLElement;
  /**
   * An empty table with the classes of the skin, whose cells take the widths of the columns.
   * @param body - with the class of the body table too, for rows of the body
   */
  createTable(body: boolean): {
    /** The table. */
    table: HTMLElement;
    /** Its empty row group. */
    tbody: HTMLElement;
  };
  /** An empty row with the classes of the skin. */
  createRow(): HTMLElement;
  /**
   * A cell of a column with its content, as the cells of the body: a cell of a column with an editor takes the focus.
   * @param column - the column
   * @param row - the values of the cell
   */
  createCell(column: BroEditingColumn, row: BroRow): HTMLElement;
  /**
   * The column of a cell.
   * @param cell - a cell of the body or of createCell()
   */
  columnOf(cell: Element): BroEditingColumn | undefined;
  /**
   * The cell of a column in a row.
   * @param tr - a row of the body, or one with the cells of createCell()
   * @param column - the column
   */
  cellOf(tr: Element, column: BroEditingColumn): HTMLElement | null;

  /**
   * Shows a toolbar in the place of the main one or of the search. A table without a toolbar shows none.
   * @param toolbar - the toolbar element
   */
  replaceToolbar(toolbar: HTMLElement): void;
  /**
   * The main toolbar comes back in the place of the one of replaceToolbar().
   * @param focus - gives the focus to the button that had it before replaceToolbar()
   */
  restoreToolbar(focus: boolean): void;

  /**
   * Shows a toast in the line of the paginator, in place of the shown one, with the look of the toasts of the application.
   * @param toast - the toast
   * @returns hides this toast, and does nothing when it is gone or another one took its place
   */
  showToast(toast: BroEditingToast): () => void;

  /** The height of the body container as drawn now, in px. */
  bodyHeight(): number;
  /**
   * The body moves to its height from another one.
   * @param height - the height that the body starts from, in px
   */
  moveBodyHeight(height: number): void;
  /**
   * Starts an eased animation; a run with the same key replaces the previous one.
   * @param key - the key of the animation
   * @param params - its parameters
   */
  animate(key: string, params: BroAnimateParams): void;
  /**
   * Ends an animation where it is.
   * @param key - the key of the animation
   */
  cancelAnimation(key: string): void;

  /** Runs one change of the table in its phases: the state, the writes, the reads, the animations and the events. */
  readonly update: BroUpdater;
  /**
   * State phase: a row in the place of a shown one. The rows keep their order until the next sort or filter.
   * @param previousRow - the row object of the application that goes
   * @param row - the row object of the application that comes
   */
  replaceRow(previousRow: BroRow, row: BroRow): void;
  /**
   * State phase: a new row joins the rows of the application in its place. A row that rowNumberOf() does not know changes the
   * total of the server mode only.
   * @param row - the row object of the application
   * @param page - the page that the table shows then
   * @param place - its place
   */
  insertRow(row: BroRow, page: number, place: BroRowPlace): void;
  /**
   * The number that a new row would have among the shown rows, from 1, or none for a row that they would not have.
   * @param row - the row object of the application
   * @param place - its place
   */
  rowNumberOf(row: BroRow, place: BroRowPlace): number | undefined;
  /**
   * The index of a row among the rows of the application, or -1.
   * @param row - the row object of the application
   */
  indexOf(row: BroRow): number;
  /** The filters and the sort of the table. */
  query(): BroRowsQuery;
  /** The server mode asks for the shown page and then for other loaded ones, whose answers tell the places of new rows (rowsFound). An update of its own. */
  findRows(): void;
  /**
   * State phase: a row leaves the rows of the application, in the server mode after leaveRow().
   * @param row - the row object of the application
   */
  removeRow(row: BroRow): void;
  /**
   * State phase of the server mode: the server has deleted the row, which stays shown until leavingRows() gives it.
   * @param row - the row object of the application
   */
  leaveRow(row: BroRow): void;
  /** The deleted rows of the server mode that may close now: the page has the rows for their places. */
  leavingRows(): BroRow[];
  /** State phase of the server mode: the table waits for replaceRows(), or for endRefresh(). */
  startRefresh(): void;
  /** State phase of the server mode: the end of startRefresh() without new rows, unless the table waits for a page too. */
  endRefresh(): void;
  /**
   * Render phase: the rows after replaceRow(), each in its place with its open details.
   * @param frame - the phases of the update
   */
  renderReplacedRow(frame: BroFrame): void;
  /**
   * Render phase: the rows after insertRow() or removeRow(), with the paginator of their number.
   * @param frame - the phases of the update
   */
  renderRows(frame: BroFrame): void;
  /** Render phase: the progress of the header, the overlay and the paginator after startRefresh() or endRefresh(). */
  renderStatus(): void;
  /**
   * The server mode asks the application for the first page again, with the filters and the sort: an update of its own.
   * @param reason - the name of the change in the debug line
   */
  reload(reason: string): void;
  /**
   * The rows scroll to a page that is loaded, as by the paginator: an update of its own.
   * @param page - the number of the page, from 1
   * @param onEnd - runs when the scroll ends, also when another change of the table ends it; it may still be in its update
   */
  showPage(page: number, onEnd: () => void): void;
  /**
   * State phase of the server mode: the number of the shown rows that the application still works on. The query of a page
   * that the user asks for meanwhile waits for them, as the deletion moves the pages of the server.
   * @param count - the number of the rows
   */
  holdPages(count: number): void;
  /**
   * The server mode asks the application for the page that waited for holdPages(), or for the rows that the shown page misses after insertRow() or removeRow(), an
   * update of its own. The shown rows stay, the new ones follow them. The local mode has them already.
   * @param check - asks in any case, for the total after a row that the table has not loaded
   */
  fillPage(check: boolean): void;
}

/** The Inline Editing module for one skin: every table of the skin gets its own Inline Editing when it renders. */
export interface BroInlineEditingModule {
  /**
   * Creates Inline Editing of one table; the controller of the table calls it once.
   * @param table - what the table gives Inline Editing
   */
  create(table: BroInlineEditingTable): BroInlineEditing;
}

/** The connected modules by the names of their skins; useInlineEditing() sets them. */
const modules = new Map<string, BroInlineEditingModule>();

/**
 * Connects the Inline Editing module for a skin: every table with this skin that renders afterwards gets its own Inline
 * Editing. The entry of the module for the skin calls it, as a skin calls registerSkin().
 * @group Rendering helpers
 * @param skin - the name of the skin in config.skin
 * @param impl - the module with the elements of the skin
 * @since 1.4.0
 */
export function useInlineEditing(skin: string, impl: BroInlineEditingModule): void {
  modules.set(skin, impl);
}

/** The connected module of a skin, if any. */
export function getInlineEditing(skin: string): BroInlineEditingModule | undefined {
  return modules.get(skin);
}
