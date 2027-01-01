import {columnsWidthEvent, detailsToggleEvent, errorEvent, filtersFilterEvent, filtersServerLoadedEvent, filtersSortEvent, paginatorPageEvent, rowAddOpenEvent, selectionToggleEvent, stateRetryEvent, themeChangeEvent, toolbarSelectionAllEvent, toolbarSelectionCloseEvent} from '../shared/events';
import {BroFrame, type BroUpdate}                                                                                                                                                                                                                                              from '../shared/frame';
import type {BroInlineEditing}                                                                                                                                                                                                                                                 from '../shared/inline-editing';
import {dispatchAction}                                                                                                                                                                                                                                                        from '../shared/interaction';
import {createIslandTable, getIslandDetails}                                                                                                                                                                                                                                   from '../shared/island';
import type {BroFilters, BroQuery}                                                                                                                                                                                                                                             from '../shared/query';
import {type BroRowContextMenu, type BroRowSelection, getRowContextMenu, getRowSelection}                                                                                                                                                                                      from '../shared/row-features';
import type {BroContext, BroControllerContext}                                                                                                                                                                                                                                 from '../types/context';
import type {BroPageChange}                                                                                                                                                                                                                                                    from '../types/pagination';
import type {BroActionDataMap, BroAddRowOptions, BroAppendRowsOptions, BroColSort, BroErrorDetail, BroEventDetail, BroRemoveRowOptions, BroReplaceRowsOptions, BroRow, BroRowEditData, BroRowState, BroTableAction, BroTableState, BroToast}                                   from '../types/table-bro';
import {BroBodyController}                                                                                                                                                                                                                                                     from './body.controller';
import {BroColumnsController}                                                                                                                                                                                                                                                  from './columns.controller';
import {BroDetailsController}                                                                                                                                                                                                                                                  from './details.controller';
import {createInlineEditing}                                                                                                                                                                                                                                                   from './editing.controller';
import {BroHostWidthController}                                                                                                                                                                                                                                                from './host-width.controller';
import {acceptNoRows, acceptPage, acceptRows, appendRows, type BroDataState, type BroLoad, failPage, filterRows, getAppendRange, isAnswerEarly, isPageShort, loadedRows, pagesToFind, requestFill, requestFind, requestLoad, rowsQuery, setPage, sortRows, startRefresh}       from './state';

/** The time that a toast without an action shows, in ms: the snackbar of Material stays from 4 to 10 seconds. */
const toastDuration: number = 5000;

export class BroController {
  readonly ctx: BroContext;

  /** The same object as ctx.state, but writable: only the controller writes the state. */
  private readonly state: BroDataState;
  // The parts of the controller in the order of their dependencies: each one gets the ones before it
  /** The measurement and the layout of the columns. */
  private readonly columnsCtrl: BroColumnsController;
  /** The render phase of the rows: the body, the details, the paginator and the status. */
  private readonly bodyCtrl: BroBodyController;
  /** The details of the rows: their opening and the loading of server details. */
  private readonly detailsCtrl: BroDetailsController;
  /** The columns that follow the width of the host. */
  private readonly hostWidthCtrl: BroHostWidthController;
  /** Inline Editing of the table; null without its module. */
  private readonly inlineEditing: BroInlineEditing | null;
  /** The context menu of the rows, of a table with rowContextMenu. */
  private readonly rowContextMenuCtrl: BroRowContextMenu | null;
  /** The selection of the rows, of a table with rowSelection. */
  private readonly selectionCtrl: BroRowSelection | null;
  /** The table has a config of a module that is not connected: it shows the fail state and takes no rows. */
  private readonly missingModule: BroErrorDetail | null = null;
  /** The inputs of the actions of the table, by the name of the action: each gets the data of its action and its sender. */
  private readonly actions: {[A in BroTableAction]?: (data: BroActionDataMap[A], target: EventTarget | null) => void} = {
    [detailsToggleEvent]: (_, target) => this.detailsCtrl.onToggle(target),
    // The columns take a known new width of the table at once, without measurement; they come with the table
    [columnsWidthEvent]: width => this.hostWidthCtrl.onDeclaredWidth(width),
    [filtersFilterEvent]: change => this.ctx.config.server ? this.onServerFilter(change) : this.onFilterRows(change),
    [filtersSortEvent]: change => this.ctx.config.server ? this.onServerSort(change) : this.onSortRows(change),
    [paginatorPageEvent]: change => this.onPage(change),
    [rowAddOpenEvent]: () => this.onOpenRowDraft(),
    [stateRetryEvent]: () => this.onRetry(),
    [selectionToggleEvent]: (_, target) => this.selectionCtrl?.onToggle(target),
    [toolbarSelectionAllEvent]: () => this.selectionCtrl?.onSelectAll(),
    [toolbarSelectionCloseEvent]: () => this.selectionCtrl?.onSelectRows([])
  };

  constructor(ctx: BroControllerContext) {
    this.ctx = ctx;
    this.state = ctx.state;
    this.columnsCtrl = new BroColumnsController(ctx);
    this.bodyCtrl = new BroBodyController(ctx, this.columnsCtrl);
    this.detailsCtrl = new BroDetailsController(ctx, (reason, update) => this.update(reason, update), this.bodyCtrl);
    this.hostWidthCtrl = new BroHostWidthController(ctx, (reason, update) => this.update(reason, update), this.columnsCtrl, this.bodyCtrl);

    // The prerender has no rows to select
    const RowSelection = (ctx.config.rowSelection && !ctx.config.prerender) ? getRowSelection() : null;

    this.selectionCtrl = RowSelection && new RowSelection(ctx, (reason, update) => this.update(reason, update), this.bodyCtrl);

    const RowContextMenu = (ctx.config.rowContextMenu && !ctx.config.prerender) ? getRowContextMenu() : null;

    this.rowContextMenuCtrl = RowContextMenu && new RowContextMenu(ctx, (reason, update) => this.update(reason, update), this.selectionCtrl && (row => this.selectionCtrl!.onSelectRows([row])));

    // Island Details extends the layout of the body; the prerender shows the loading state with the window shadow of the core
    if (ctx.config.rowDetailsIsland && !ctx.config.prerender) {
      const islandDetails = getIslandDetails();

      if (islandDetails) {
        ctx.layout.extend(islandDetails.create(createIslandTable(ctx)));
      } else {
        this.missingModule = {
          code: 'island-details-missing',
          message: '[table-bro] rowDetailsIsland needs the Island Details module, import @table-bro-extended/island-details before the table renders.'
        };
      }
    }

    this.inlineEditing = ctx.config.prerender
      ? null
      : createInlineEditing(ctx, {
          update: (reason, update) => this.update(reason, update),
          renderReplacedRow: frame => this.renderReplacedRow(frame),
          renderRows: frame => this.renderListedRows(frame),
          renderStatus: () => this.bodyCtrl.renderStatus(),
          reload: reason => this.onReload(reason),
          showPage: (page, onEnd) => this.onShowPage(page, onEnd),
          fillPage: check => this.onFillPage(check),
          findRows: () => this.onFindRows()
        });

    if (!this.inlineEditing && !ctx.config.prerender && (ctx.config.rowAdd || ctx.cols.some(col => col.editor))) {
      this.missingModule ??= this.inlineEditingMissing;
    }

    // One theme subscription per table: the body that shows a state renders it with the icons of the new theme
    ctx.themeService.themeChanges.addEventListener(themeChangeEvent, () => {
      this.update(themeChangeEvent, {
        render: () => this.ctx.view.tbody?.renderShownState()
      });
    }, {signal: ctx.signal});
  }

  /**
   * The first render of the body and the paginator. The rows from configure come in the state phase of the same update,
   * so the body renders once, with them; without rows the table shows loading until replaceRows.
   * @phase input
   */
  mount(rows: BroRow[] | null | undefined): void {
    this.debug('mount', rows);

    this.update('mount', {
      // Without its module, a table of Island Details or of Inline Editing shows the fail state instead of its rows
      state: () => {
        // null is the failure of an earlier render, which a new render keeps
        if (this.missingModule || rows === null) {
          acceptNoRows(this.ctx, 'fail');
        } else if (rows === undefined) {
          acceptNoRows(this.ctx, 'loading');
        } else {
          acceptRows(this.ctx, rows);
        }
      },
      render: frame => {
        const {page, pageSize, total} = this.state.pagination;

        // The paginator comes first: a body that fails shows the fail state with it, and later rows find it. It renders
        // disabled as renderStatus sets it, since the elements of a prerender get no attribute after their render
        this.ctx.view.regions.renderPaginator({page, pageSize, total, disabled: this.state.status !== 'idle' || !this.state.rows?.length});

        this.bodyCtrl.mountTableBody(frame);

        if (!this.state.rows?.length) {
          this.bodyCtrl.renderNoRowsState();
        }

        this.bodyCtrl.renderStatus();
      },
      events: () => {
        if (this.missingModule) {
          this.dispatchError(this.missingModule);
        }
      }
    });

    this.inlineEditing?.mounted();
    this.hostWidthCtrl.observe();
    this.hostWidthCtrl.remeasureAfterFonts();
  }

  /**
   * Element disconnection: the core subscriptions are already removed by ctx.signal; this stops the animations and releases the theme service.
   * @phase input
   */
  dispose(): void {
    this.ctx.motion.cancelAll();
    this.ctx.themeService.destroy();
  }

  /**
   * The body of the public replaceRows.
   * @phase input
   */
  onReplaceRows(rows: BroRow[], {total, emptyState}: BroReplaceRowsOptions): void {
    this.debug('onReplaceRows', rows, total, emptyState);

    if (this.missingModule) {
      return;
    }

    const {load, shift} = this.state;

    if (load?.find && load.page === 1) {
      return this.onFoundRows(rows, total);
    }

    // The first page fills the hole of a removed row: the shown rows stay
    if (shift && load?.page === 1 && (load.quiet || load.to) && rows.length) {
      return this.onPageAnswer(rows, total);
    }

    // A row was removed while the query was on its way
    if (shift && load) {
      rows = rows.filter(({id}) => !shift.removed.has(id));
    }

    this.inlineEditing?.rowsReplacing();

    // The answer of the server to a sort, a search or a page of the table keeps the widths of the columns, as the local mode does
    const answer = this.ctx.config.server && this.state.status === 'refreshing';

    this.update('onReplaceRows', {
      state: () => acceptRows(this.ctx, rows, total),
      render: frame => {
        if (this.state.rows?.length) {
          this.bodyCtrl.renderRows(frame, !answer);
          this.bodyCtrl.renderPaginator();
        } else {
          this.bodyCtrl.renderNoRowsState(emptyState);
        }

        this.bodyCtrl.renderStatus();
      }
    });
  }

  /**
   * The body of the public appendRows. Relevant only for working with **server**
   * pagination - target pagination to scroll after loading
   *
   * After a change of the page size the first rows of a page may be loaded already: an answer with the whole page gives
   * only the rows after them (getAppendRange). Any other rows are appended as they are.
   * @phase input
   */
  onAppendRows(rows: BroRow[], {total}: BroAppendRowsOptions): void {
    this.debug('onAppendRows', rows, total);

    const sourceRows = this.state.sourceRows;

    if (this.state.load?.find) {
      return this.onFoundRows(rows, total);
    }

    // Loaded rows follow shown rows: a table that loads, failed or shows no rows takes its rows with replaceRows
    if (this.missingModule || !sourceRows?.length) {
      // The answer to a retry of a table without rows: the application saw no new query and adds the rows to the failed ones
      if (!this.missingModule && this.state.status === 'refreshing' && this.state.load && !this.state.load.more) {
        this.onReplaceRows(rows, {total});
      }

      return;
    }

    this.inlineEditing?.rowsLoading();

    if (this.ctx.config.server && isAnswerEarly(this.state)) {
      return this.onEarlyAnswer();
    }

    if (this.state.shift) {
      return this.onPageAnswer(rows, total);
    }

    // The rows answer the last load intent: they take its page and its page size, else those that the table shows
    const {load} = this.state;
    const {page, pageSize} = load || this.state.pagination;

    if (load?.more) {
      const {start, end} = getAppendRange(rows.length, sourceRows.length, page, pageSize, total);

      // Nothing to append: the answer ends the refresh of the load intent
      if (start >= end) {
        return this.update('onAppendRows', {
          state: () => this.state.status = 'idle',
          render: () => this.bodyCtrl.renderStatus()
        });
      }

      rows = rows.slice(start, end);
    }

    // The rows before the loaded ones: the arrays of the body views are the source rows, so they grow with them
    const from = sourceRows.length;

    this.update('onAppendRows', {
      state: () => {
        rows = appendRows(this.ctx, rows, from, total, page, pageSize);
      },
      render: frame => {
        // The local mode shows the rows through its filters and sort: the body keeps its rows by their keys
        if (!this.ctx.config.server) {
          return this.renderDerivedRows(frame);
        }

        this.bodyCtrl.renderLoadedRows(frame, rows, from);
        // Screen readers no longer hear the failure whose place the rows take
        this.bodyCtrl.renderLiveStatus();

        /** Hide progress */
        this.bodyCtrl.renderStatus();
      }
    });
  }

  /**
   * The answer to a page came before the end of a deletion that the server may know already: the page waits for the end
   * and is asked for again. A page that fills the shown one is asked for by the end of the deletion itself.
   * @phase input
   */
  private onEarlyAnswer(): void {
    const {load} = this.state;

    this.update('onEarlyAnswer', {
      keepsMotion: true,
      state: () => {
        if (load && !load.quiet) {
          this.state.heldPage = load.to ?? {page: load.page, pageSize: load.pageSize};
        }

        this.state.load = undefined;
      }
    });
  }

  /**
   * A page of the server mode after a new or a removed row: the rows that the table does not have follow the shown ones.
   * A row that still opens or closes goes on meanwhile.
   * @phase input
   */
  private onPageAnswer(answer: BroRow[], total: number | undefined): void {
    this.inlineEditing?.rowsLoading();

    const from = this.state.sourceRows?.length ?? 0;
    let page: ReturnType<typeof acceptPage>;

    this.update('onPageAnswer', {
      keepsMotion: !!this.state.load?.quiet,
      state: () => page = acceptPage(this.ctx, answer, total),
      render: frame => {
        this.bodyCtrl.renderLoadedRows(frame, page.rows, from, page.arrived);
        this.bodyCtrl.renderStatus();
      },
      events: () => {
        const {load} = this.state;

        // The deleted rows close first: an application that answers at once finds them gone. The module may send a query of its own
        this.inlineEditing?.rowsLoaded();

        if (load) {
          this.dispatchServerLoad();
        }
      }
    });
  }

  /**
   * After a new or a removed row of the server mode: the shown page asks for the rows that it misses. A query of the
   * first page on its way, as of a sort, goes out again, since its answer may not know the change; any other one is
   * followed by another query (acceptPage).
   * @param check - the table asks in any case, for the total after a row that it has not loaded
   * @phase input
   */
  private onFillPage(check: boolean): void {
    const {heldPage, heldRows, load, sourceRows} = this.state;

    if (!this.ctx.config.server) {
      return;
    }

    if (heldPage && !heldRows) {
      this.state.heldPage = undefined;

      return this.onServerPage(heldPage);
    }

    if (sourceRows === undefined) {
      this.onReload('onFillPage');
    } else if (load && !load.quiet && !load.to && load.page === 1) {
      this.dispatchServerLoad();
    } else if (!load && (check || isPageShort(this.state))) {
      this.update('onFillPage', {
        state: () => requestFill(this.ctx),
        events: () => this.dispatchServerLoad()
      });
    }
  }

  /**
   * Inline Editing looks for its new rows without a position in the shown page, then in the other loaded ones: their usual queries. A query on
   * its way goes first, and its answer tells the module (rowsLoaded). A search on its way may not know the last row, so it
   * starts again.
   * @phase input
   */
  private onFindRows(): void {
    const {load, sourceRows} = this.state;

    if (load?.find) {
      load.again = true;
    } else if (!load && sourceRows) {
      this.update('onFindRows', {
        keepsMotion: true,
        state: () => requestFind(this.ctx),
        events: () => this.dispatchServerLoad()
      });
    }
  }

  /**
   * The answer to the query of onFindRows(), which only tells the places of the new rows. An answer that may not know a
   * later change is asked for again, and a row that is not there may be in another loaded page. Then comes the page that the user has asked for meanwhile.
   * @phase input
   */
  private onFoundRows(answer: BroRow[], total?: number): void {
    const load = <BroLoad>this.state.load;
    const {again, page, pageSize, to} = load;

    this.update('onFoundRows', {
      keepsMotion: true,
      state: () => {
        this.state.load = undefined;

        if (again) {
          requestFind(this.ctx, to);
        } else if (to) {
          this.state.status = 'idle';
        }
      },
      render: () => this.bodyCtrl.renderStatus(),
      events: () => {
        if (again) {
          return this.dispatchServerLoad();
        }

        const pages = pagesToFind(this.state, load, answer);

        if (this.inlineEditing?.rowsFound(answer, (page - 1) * pageSize, total, !pages)) {
          return this.update('onFindRows', {
            keepsMotion: true,
            state: () => requestFind(this.ctx, to, pages),
            events: () => this.dispatchServerLoad()
          });
        }

        if (to) {
          this.onPage(to);
        }
      }
    });
  }

  /**
   * The body of the public setState.
   * @phase input
   */
  onSetState(state: BroTableState): void {
    this.debug('onSetState', state);

    if (this.missingModule) {
      return;
    }

    // A query that fills the shown page is no refresh: the table stays in use, and its rows and its editor with it
    if (this.state.load?.quiet && (state === 'refreshing' || state === 'idle')) {
      if (state === 'idle') {
        const {find} = this.state.load;

        this.state.load = undefined;

        if (find) {
          this.inlineEditing?.rowsFound([], 0, undefined, true);
        }

        // The query failed: the deleted rows wait no longer
        this.inlineEditing?.rowsLoaded();
      }

      return;
    }

    // The end of a loading that the table has not shown, as of a query that filled the page: the rows are there
    if (state === 'idle' && this.state.status === 'idle') {
      return;
    }

    this.inlineEditing?.rowsReplacing();

    // A table that loads already keeps its loading state
    const loading = (state === 'loading' && this.state.status === 'loading');

    this.update('onSetState', {
      state: () => {
        if (state === 'loading' || (state === 'fail' && !failPage(this.ctx))) {
          acceptNoRows(this.ctx, state);
        } else if (state === 'refreshing') {
          startRefresh(this.ctx);
        } else if (this.state.status === 'refreshing') {
          this.state.status = 'idle';
        }
      },
      render: frame => {
        if (this.state.failedPage && state === 'fail') {
          this.bodyCtrl.renderFailedPage(frame);
        } else if ((state === 'loading' && !loading) || state === 'fail') {
          this.bodyCtrl.renderNoRowsState();
        }

        this.bodyCtrl.renderStatus();
      }
    });
  }

  /**
   * The body of the public selectRows. A table without rowSelection has no selection.
   * @phase input
   */
  onSelectRows(rows: BroRow[]): void {
    this.debug('onSelectRows', rows);

    this.selectionCtrl?.onSelectRows(rows);
  }

  /**
   * The body of the public showToast.
   * @phase input
   */
  onShowToast(toast: BroToast | null): void {
    this.debug('onShowToast', toast);

    // A toast with an action stays until the user acts, as Material asks; one without it goes by itself
    const shown = toast && {...toast, duration: toast.action ? undefined : toast.duration ?? toastDuration};

    this.update('onShowToast', {
      render: () => {
        const {regions, thead} = this.ctx.view;

        // The focus was in the toast, which is gone: the checkbox of the header takes it
        if (regions.renderToast(shown, () => this.onShowToast(null)) && !toast) {
          thead.focusSelection();
        }
      }
    });
  }

  /**
   * The body of the public updateRow.
   * @phase input
   */
  onUpdateRow(row: BroRow, previousRow: BroRow): void {
    this.withInlineEditing(editing => editing.updateRow(row, previousRow));
  }

  /**
   * The body of the public rejectEdit.
   * @phase input
   */
  onRejectEdit(edit: BroRowEditData, errors: Record<string, string>, message?: string): void {
    this.withInlineEditing(editing => editing.rejectEdit(edit, errors, message));
  }

  /**
   * The body of the public openRowDraft.
   * @phase input
   */
  onOpenRowDraft(): void {
    this.withInlineEditing(editing => editing.openRowDraft());
  }

  /**
   * The body of the public addRow.
   * @phase input
   */
  onAddRow(row: BroRow, options: BroAddRowOptions): void {
    this.withInlineEditing(editing => editing.addRow(row, options));
  }

  /**
   * The body of the public removeRow.
   * @phase input
   */
  onRemoveRow(row: BroRow, options: BroRemoveRowOptions): void {
    this.withInlineEditing(editing => editing.removeRow(row, options));
  }

  /**
   * The body of the public removeRows.
   * @phase input
   */
  onRemoveRows(rows: BroRow[], options: BroRemoveRowOptions): void {
    this.withInlineEditing(editing => editing.removeRows(rows, options));
  }

  /**
   * The body of the public setRowState.
   * @phase input
   */
  onSetRowState(row: BroRow, state: BroRowState, message?: string): void {
    this.withInlineEditing(editing => editing.setRowState(row, state, message));
  }

  /**
   * The body of the public rejectRow.
   * @phase input
   */
  onRejectRow(errors: Record<string, string>, message?: string): void {
    this.withInlineEditing(editing => editing.rejectRow(errors, message));
  }

  /**
   * Hands a call of a method of the editing to the module; a table without it reports that it is missing.
   * @phase input
   */
  private withInlineEditing(call: (editing: BroInlineEditing) => void): void {
    if (this.inlineEditing) {
      call(this.inlineEditing);
    } else {
      this.dispatchError(this.inlineEditingMissing);
    }
  }

  /**
   * The error of a table without the module Inline Editing of its skin.
   * @phase events
   */
  private get inlineEditingMissing(): BroErrorDetail {
    return {
      code: 'inline-editing-missing',
      message: `[table-bro] The editing needs the Inline Editing module, connect @table-bro-extended/inline-editing for the skin "${this.ctx.config.skin}" before the table renders.`
    };
  }

  /**
   * The bro-error event for the application.
   * @phase events
   */
  private dispatchError(detail: BroErrorDetail): void {
    this.ctx.host.dispatchEvent(new CustomEvent<BroErrorDetail>(errorEvent, {bubbles: true, detail}));
  }

  /**
   * The load intent of the first page of the server mode with the current filters and sort, as after a new or a removed row.
   * @phase input
   */
  private onReload(reason: string): void {
    this.update(reason, {
      state: () => requestLoad(this.ctx, 1, this.state.pagination.pageSize),
      render: () => this.bodyCtrl.renderStatus(),
      events: () => this.dispatchServerLoad()
    });
  }

  /**
   * The actions of the views: the bro-action events that reach the host. Each action of the table goes to its input in
   * the map actions; the other actions, such as the ones of the toolbar buttons and of custom cells, are for the application.
   * @phase input
   */
  onDelegateEvents(event: CustomEvent<BroEventDetail>): void {
    const {action, data} = event.detail;

    this.debug(action, data);

    // A table of Island Details without its module takes no rows: a sort, a search or a page would wait for them forever
    if (this.missingModule) {
      return;
    }

    // An action of the table goes to its input with its data; the map types the data of each action
    if (Object.prototype.hasOwnProperty.call(this.actions, action)) {
      // A sort, a filter, a page or open details move the cells: the open editor goes with them
      this.inlineEditing?.rowsChanging();

      (<(data: unknown, target: EventTarget | null) => void>this.actions[<BroTableAction>action])(data, event.target);
    }
  }

  /**
   * A change of the filters of the local mode: the rows of the accumulated filters and the sort. The rows start at the
   * first page; the cleared filters bring back the page before the filtering.
   * @phase input
   */
  onFilterRows(change: BroFilters): void {
    this.update(filtersFilterEvent, {
      state: () => filterRows(this.ctx, change),
      render: frame => this.renderDerivedRows(frame)
    });
  }

  /**
   * A sort of the local mode: the rows of the filters in the new order.
   * @phase input
   */
  onSortRows(change: BroColSort<BroRow>): void {
    this.update(filtersSortEvent, {
      state: () => sortRows(this.ctx, change),
      render: frame => {
        this.ctx.view.thead.renderActiveSort(change);

        if (!this.state.rows?.length) {
          this.bodyCtrl.renderEmptyDerivedRows();
        } else {
          this.bodyCtrl.renderRows(frame);
        }

        this.bodyCtrl.renderStatus();
      }
    });
  }

  /**
   * A change of the filters of the server mode: the load intent of the first page with the accumulated filters.
   * @phase input
   */
  private onServerFilter(change: BroFilters): void {
    this.update(filtersFilterEvent, {
      state: () => {
        this.state.filter = {...this.state.filter, ...change};

        requestLoad(this.ctx, 1, this.state.pagination.pageSize);
      },
      render: () => this.bodyCtrl.renderStatus(),
      events: () => this.dispatchServerLoad()
    });
  }

  /**
   * A sort of the server mode: the header shows it at once, and the load intent of the first page asks for the rows
   * in the new order.
   * @phase input
   */
  private onServerSort(change: BroColSort): void {
    this.update(filtersSortEvent, {
      state: () => {
        this.state.sort = change;

        requestLoad(this.ctx, 1, this.state.pagination.pageSize);
      },
      render: () => {
        this.ctx.view.thead.renderActiveSort(change);

        this.bodyCtrl.renderStatus();
      },
      events: () => this.dispatchServerLoad()
    });
  }

  /**
   * The paginator asks for a page. A page past the rows changes nothing; the server mode loads a page whose rows are not
   * loaded yet, and any other page scrolls into view.
   * @phase input
   */
  private onPage(pagination: BroPageChange): void {
    const {page, pageSize} = pagination;
    const {config, state} = this.ctx;
    const loaded = loadedRows(state);
    const total = config.server ? state.pagination.total : state.rows?.length;

    if (page < 1 || (page - 1) * pageSize >= (total ?? Infinity)) {
      return;
    }

    if (state.failedPage && (page - 1) * pageSize > loaded) {
      // The rows load in their order: the page after a failed one asks for the failed one again
      this.onRetry();
    } else if (config.server && page * pageSize > loaded && (total ?? 0) > loaded) {
      this.onServerPage(pagination);
    } else {
      // The user goes to a page that is there instead of the one that waits for a deletion
      if (state.heldPage) {
        this.update('onPage', {
          state: () => {
            this.state.heldPage = undefined;
            this.state.status = 'idle';
          },
          render: () => this.bodyCtrl.renderStatus()
        });
      }

      this.onScrollPage(page, pageSize);
    }
  }

  /**
   * The paginator of the server mode needs rows that are not loaded: the load intent of its page and page size.
   * @phase input
   */
  private onServerPage({page, pageSize}: BroPageChange): void {
    this.inlineEditing?.rowsLoading();

    const {heldRows, load, shift} = this.state;

    // The application still deletes a row: the pages of its server move by it, so the query follows the deletion
    if (heldRows && !load) {
      return this.update(paginatorPageEvent, {
        state: () => {
          this.state.heldPage = {page, pageSize};
          startRefresh(this.ctx);
        },
        render: () => this.bodyCtrl.renderStatus()
      });
    }

    // The page waits for the query that is on its way after a new or a removed row, so two answers never cross
    if (load?.quiet || load?.to || (shift && load && load.page > 1)) {
      return this.update(paginatorPageEvent, {
        state: () => {
          this.state.load = {...load, quiet: false, to: {page, pageSize}};
          startRefresh(this.ctx);
        },
        render: () => this.bodyCtrl.renderStatus()
      });
    }

    this.update(paginatorPageEvent, {
      state: () => shift ? requestFill(this.ctx, {page, pageSize}) : requestLoad(this.ctx, page, pageSize, true),
      render: () => this.bodyCtrl.renderStatus(),
      events: () => this.dispatchServerLoad()
    });
  }

  /**
   * The button Retry of a failure. The server mode sends the failed load intent again: of the failed page, or of the first
   * page of a table without rows. In the local mode the action is for the application.
   * @phase input
   */
  private onRetry(): void {
    const {failedPage, load, pagination, shift, sourceRows, status} = this.state;

    // A second press waits for the answer to the first one
    if (!this.ctx.config.server || status !== 'idle' || (sourceRows?.length && !failedPage)) {
      return;
    }

    this.update(stateRetryEvent, {
      state: () => {
        if (!failedPage || !load) {
          requestLoad(this.ctx, 1, pagination.pageSize);
        } else if (shift) {
          requestFill(this.ctx, load.to ?? {page: load.page, pageSize: load.pageSize});
        } else {
          requestLoad(this.ctx, load.page, load.pageSize, true);
        }
      },
      render: () => {
        // The paginator may have gone past the failed page
        if (failedPage) {
          this.bodyCtrl.renderPaginator();
        }

        this.bodyCtrl.renderStatus();
      },
      events: () => this.dispatchServerLoad()
    });
  }

  /**
   * A page of loaded rows, or a new page size over them: the rows scroll to the page, also from a failed one.
   * @phase input
   */
  private onScrollPage(page: number, pageSize: number): void {
    this.update(paginatorPageEvent, {
      state: () => setPage(this.ctx, page, pageSize),
      render: frame => {
        this.bodyCtrl.renderScroll(frame);
        this.bodyCtrl.renderLiveStatus();
      }
    });
  }

  /**
   * Inline Editing shows a page of the loaded rows: they scroll to it, and the paginator follows.
   * @param page - the page
   * @param onEnd - runs after the scroll
   * @phase input
   */
  private onShowPage(page: number, onEnd: () => void): void {
    this.update('onShowPage', {
      state: () => setPage(this.ctx, page, this.state.pagination.pageSize),
      render: frame => {
        this.bodyCtrl.renderScroll(frame, onEnd);
        this.ctx.view.paginator.initPaginator({page});
      }
    });
  }

  /**
   * The rows of the filters of the local mode in the body, on the page of the state, and the paginator of their number;
   * no rows show the empty state of the filters.
   * @phase render
   */
  private renderDerivedRows(frame: BroFrame): void {
    const {view} = this.ctx;
    const total = this.state.rows?.length ?? 0;

    if (!total) {
      this.bodyCtrl.renderEmptyDerivedRows();
      this.bodyCtrl.renderStatus();

      return;
    }

    this.bodyCtrl.renderRows(frame);

    view.paginator.initPaginator({page: this.state.pagination.page, total: this.ctx.config.server ? this.state.pagination.total : total});

    this.bodyCtrl.renderStatus();
  }

  /**
   * The rows of the local mode after one is added or removed: the first row of an empty table measures its columns, as
   * the rows of replaceRows do, and a table without its last row shows that it has no data.
   * @phase render
   */
  private renderListedRows(frame: BroFrame): void {
    if (!this.state.sourceRows?.length) {
      const filtered = this.ctx.config.server && Object.values(this.state.filter ?? {}).some(value => value !== undefined && value !== null && value !== '');

      this.bodyCtrl.renderNoRowsState(filtered ? 'not-found' : undefined);
      this.bodyCtrl.renderStatus();
    } else if (this.state.rows?.length && !this.ctx.model.slots?.list.length) {
      this.bodyCtrl.renderRows(frame, true);
      this.bodyCtrl.renderPaginator();
      this.bodyCtrl.renderStatus();
    } else {
      this.renderDerivedRows(frame);
    }
  }

  /**
   * The rows of the state after one of them gave way to another in its place: the row keeps its layers and its open
   * details. A body that shows a state has no rows to render.
   * @phase render
   */
  private renderReplacedRow(frame: BroFrame): void {
    const {slots} = this.ctx.model;

    if (slots?.list.length) {
      slots.rekey(<BroRow[]>this.state.rows);
      this.bodyCtrl.renderRows(frame);
    }
  }

  /**
   * The load intent of the server mode: the query is assembled here, at the dispatch, from the given page and page size,
   * the accumulated filters, and the sort.
   * The update that sends it has started the refresh already, so an application that answers at once, even from
   * a listener added before the one of the table, finds the table refreshing and ends the refresh with its rows.
   * A second load intent before the answer keeps the refresh on.
   * @phase events
   */
  private dispatchServerLoad(): void {
    // requestLoad() sets the load right before its event
    const {page, pageSize} = <{page: number; pageSize: number}>this.state.load;

    dispatchAction(this.ctx.host, filtersServerLoadedEvent, <BroQuery>{page, pageSize, ...rowsQuery(this.state)});
  }

  /**
   * One change of the table in phases: the state, the writes, one measurement, the writes that depend on it,
   * the animations, and the events last. It is synchronous: after it the DOM is ready.
   * An exception in the writes is a failed render (failRender), and the events of the change are not sent then.
   * With config.debug it logs one line: the reason, the phases it ran and the number of reads.
   * @param reason - the name of the change in the debug line: an action, a method of the element or an observer
   * @param phases - the state, the writes and the events of the change
   * @param failed - what an exception in the writes does; the update of the fail state only reports its own one
   */
  private update(reason: string, phases: BroUpdate, failed: (error: unknown) => void = error => this.failRender(error)): void {
    const {state, render, events} = phases;
    const {view} = this.ctx;
    const start = performance.now();
    const retryFocused = view.tbody?.retryFocused();
    const menuButtonFocused = this.rowContextMenuCtrl?.buttonFocused();
    const frame = new BroFrame();

    state?.();

    try {
      if (render) {
        this.inlineEditing?.changing(!!phases.keepsMotion);
      }

      render?.(frame);
      // The rows, the page or the selection may have changed: the checkboxes and the toolbar follow them
      this.selectionCtrl?.renderSelection();
      this.rowContextMenuCtrl?.renderMenu();

      if (menuButtonFocused) {
        this.rowContextMenuCtrl?.renderFocus();
      }

      // The button Retry had the focus and is gone: the one of a new failure takes it, the checkbox of the header, else the table
      if (retryFocused && !view.tbody.retryFocused() && !view.tbody.focusRetry()) {
        view.tableContainer.takeFocus(() => view.thead.focusSelection());
      }

      this.inlineEditing?.changed();

      frame.flush();
    } catch (error) {
      failed(error);

      return;
    }

    events?.();
    this.selectionCtrl?.dispatchChange();

    if (this.ctx.config.debug) {
      const phases = [
        state && 'state',
        render && 'writes',
        frame.reads && 'reads',
        frame.writes && 'dependent writes',
        frame.animations && 'animations',
        events && 'events'
      ].filter(Boolean);

      console.debug('[table-bro] update', reason, {phases, reads: frame.reads, ms: Math.round((performance.now() - start) * 10) / 10});
    }
  }

  /**
   * A write of the table threw. The table shows the fail state in a new body, as after setState('fail'), so no half-written
   * rows stay on the screen, and the application gets bro-error with the code render-failed. The exception itself goes
   * to the console as an uncaught one, after the fail state.
   * @phase input
   */
  failRender(error: unknown): void {
    this.debug('failRender', error);

    // A table that cannot show even the fail state, for example one that failed before its paginator, reports it too
    this.update('failRender', {
      state: () => acceptNoRows(this.ctx, 'fail'),
      render: frame => {
        this.bodyCtrl.renderTableBody(frame);
        frame.flush();

        this.bodyCtrl.renderState('fail');

        this.bodyCtrl.renderStatus();
      }
    }, stateError => reportError(stateError));

    // The exception reaches the window after the fail state: a handler of the error that gives new rows finds a table that takes them
    reportError(error);

    this.dispatchError({code: 'render-failed', message: (<Error>error)?.message || String(error)});
  }

  /**
   * With config.debug, logs the received action, its data, and a summary of ctx.state in one line.
   * @phase input
   */
  private debug(action: string, ...data: unknown[]): void {
    if (!this.ctx.config.debug) {
      return;
    }

    const {sourceRows, rows, filter, sort, status} = this.state;
    const {page, pageSize, total} = this.state.pagination;

    console.debug('[table-bro]', action, ...data, {
      sourceRows: sourceRows ? sourceRows.length : sourceRows,
      rows: rows ? rows.length : rows,
      filter,
      sort,
      status,
      page,
      pageSize,
      total
    });
  }
}
