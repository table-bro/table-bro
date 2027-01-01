import {isPlatformBrowser}                                                                                                                                                 from '@angular/common';
import {ChangeDetectionStrategy, Component, type ComponentRef, DestroyRef, effect, ElementRef, EnvironmentInjector, inject, input, NgZone, output, PLATFORM_ID, untracked} from '@angular/core';

import {type BroActionDetail, type BroAddRowOptions, type BroCol, type BroConfig, type BroEmptyState, type BroFilters, type BroQuery, type BroRemoveRowOptions, type BroRowEditData, type BroRowState, type BroToast, type BroUserTheme, dispatchAction, events, getSkin, type TableBroHTMLElement} from '@table-bro/core';

import {prerenderTableBroNg, TABLE_BRO_ELEMENTS} from './table-bro-prerender';
import type {BroServerFacade}                    from './table-bro.facade';

/**
 * The Angular wrapper of <table-bro>: it translates the inputs into the methods of the element and the bro-action event
 * into the outputs. The table stays one: the wrapper renders nothing of its own and keeps no pagination, sort or filters.
 * The table works outside the Angular zone, so its animation frames start no change detection; the outputs emit inside it.
 * The server render of Angular renders the table in its loading state (prerenderTableBroNg), and the browser renders the
 * table in that element: the page shows the table before the application starts.
 */
@Component({
  selector: 'table-bro-ng',
  template: '',
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TableBroNg<MODEL extends object> implements BroServerFacade<MODEL> {
  cols = input.required<BroCol<MODEL>[]>();
  /** The rows of the table; without a value, as before the first value of an async pipe, the table keeps what it shows. */
  rows = input.required<MODEL[] | undefined | null>();
  conf = input.required<BroConfig<MODEL>>();

  total = input<number>();
  rowsToAppend = input<MODEL[] | undefined>();
  /** The loading of the rows: the loading state of a table without rows, a refresh over the rows that the table shows. */
  loading = input<boolean>(false);
  /** A failed loading of the rows: the fail state of the table. */
  failed = input<boolean>(false);

  /**
   * The filters of the page outside the table, for example of a filter drawer. The table takes a new value as a change
   * of its own filters: it filters its rows in the local mode and sends a query with them in the server mode.
   * A cleared filter comes as undefined, null or an empty string; false and 0 are values of a filter.
   */
  filter = input<BroFilters<MODEL> | undefined>();
  /** The state of the table for empty rows: 'not-found' for an empty answer to a query with filters; 'no-data' without it. */
  emptyState = input<BroEmptyState>();
  /** The id of the <table-bro> element; without it the table gives itself a unique one. */
  tableId = input<string>();
  /** The theme of this table; without it the table takes the theme from its config. */
  theme = input<BroUserTheme | null>();

  action = output<BroActionDetail<MODEL>>();
  query = output<BroQuery<MODEL>>();

  /* Helpers */
  /** The loading that the table has got from the wrapper: its end without new rows ends the refresh. */
  private appliedLoading = false;
  /** The failure that the table shows: its end shows the rows of the page again. */
  private appliedFailed = false;
  /** The filters of the page the table has got from the wrapper: a new table gets the current ones again. */
  private appliedFilter: BroFilters<MODEL> | undefined;
  /** The rows the table has got from the wrapper: the same array is not delivered twice. */
  private deliveredRows: MODEL[] | undefined | null;
  /** The table sent a query after the failure it shows, as by its button Retry: the end of the loading is a new failure. */
  private retried = false;
  /** The table has selected rows, by its last bro-selection-change. */
  private selected = false;
  private tableBro?: TableBroHTMLElement;

  private elementRef: ElementRef<HTMLElement> = inject(ElementRef);
  private ngZone = inject(NgZone);

  constructor() {
    // The server render of Angular renders the table in its loading state; the browser renders it with its rows
    if (!isPlatformBrowser(inject(PLATFORM_ID))) {
      const skins = inject(TABLE_BRO_ELEMENTS);
      const injector = inject(EnvironmentInjector);
      let components: ComponentRef<unknown>[] = [];

      // The components of the elements of the skin belong to no view: they go with the table that they render
      const destroyComponents = () => components.forEach(component => component.destroy());

      inject(DestroyRef).onDestroy(destroyComponents);

      effect(() => {
        const conf = this.conf();
        const elements = skins.find(({skin}) => skin === conf.skin)?.elements;

        destroyComponents();
        // A skin of custom elements defines them in the server DOM; the host of a skin without elements for the server, or
        // of a skin that only the browser registers, stays empty
        components = (elements || (conf.skin && getSkin(conf.skin)?.defineElements)) ? prerenderTableBroNg(this.elementRef.nativeElement, this.cols(), conf, elements ?? {}, injector, this.tableId(), this.theme()) : [];
      });

      return;
    }

    // The element takes the columns and the config only at configure, so their change creates a new table
    effect(() => {
      const cols = this.cols();
      const conf = this.conf();
      const tableId = this.tableId();

      this.ngZone.runOutsideAngular(() => untracked(() => this.createTableBro(cols, conf, tableId)));
    });

    effect(() => {
      const rows = this.rows();

      this.ngZone.runOutsideAngular(() => untracked(() => this.deliverRows(rows)));
    });

    effect(() => {
      const rowsToAppend = this.rowsToAppend();

      if (!rowsToAppend) {
        return;
      }

      // One batch for one delivery: the rows go with the total of the same answer; their page is the one of the last query.
      // The server mode binds the total with the rows it appends
      this.ngZone.runOutsideAngular(() => this.table().appendRows(rowsToAppend, {total: untracked(this.total)!}));
    });

    // The loading and the failure in one effect: the end of a failure shows the rows again before a loading goes on
    effect(() => {
      const failed = this.failed();
      const loading = this.loading();

      this.ngZone.runOutsideAngular(() => untracked(() => this.applyState(failed, loading)));
    });

    effect(() => {
      const filter = this.filter();

      this.ngZone.runOutsideAngular(() => this.applyFilter(filter));
    });

    effect(() => {
      const theme = this.theme();

      if (theme !== undefined) {
        this.ngZone.runOutsideAngular(() => this.table().theme = theme);
      }
    });
  }

  /**
   * Selects rows in place of the selection of a table with rowSelection, as selectRows() of the element; an empty array
   * clears it.
   * @param rows - the rows of the page to select
   * @since 1.4.0
   */
  selectRows(rows: MODEL[]): void {
    // The server render has no table to select in
    this.ngZone.runOutsideAngular(() => this.tableBro?.selectRows(rows));
  }

  /**
   * Shows a toast in the line of the paginator, as showToast() of the element: what an action did, with one action,
   * as Undo.
   * @param toast - the toast, or null to hide the shown one
   * @since 1.4.0
   */
  showToast(toast: BroToast | null): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.showToast(toast));
  }

  /**
   * Takes back an edit that the server refused: the cell shows its previous value and the error, and an editor that the user
   * has opened meanwhile stays.
   * @param edit - the data of the event bro-row-edit
   * @param errors - the messages by the names of the fields, none for an error that belongs to no field
   * @param message - the message next to the paginator, the errors of the fields by default
   * @since 1.4.0
   */
  rejectEdit(edit: BroRowEditData<MODEL>, errors?: Record<string, string>, message?: string): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.rejectEdit(edit, errors, message));
  }

  /**
   * Opens the draft of a new row, as the button of the toolbar with the event rowAddOpenEvent does.
   * @since 1.4.0
   */
  openRowDraft(): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.openRowDraft());
  }

  /**
   * Adds the row that the application has saved in its place, and closes the draft.
   * @param row - the saved row
   * @param options - its position in the server mode, and what the table does for a row of another user
   * @since 1.4.0
   */
  addRow(row: MODEL, options?: BroAddRowOptions): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.addRow(row, options));
  }

  /**
   * Keeps the draft open and shows why the application has not saved it.
   * @param errors - the messages by the names of the fields, none for an error that belongs to no field
   * @param message - the message next to the paginator, the errors of the fields by default
   * @since 1.4.0
   */
  rejectRow(errors?: Record<string, string>, message?: string): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.rejectRow(errors, message));
  }

  /**
   * Takes a row out of the table, as after the server deleted it.
   * @param row - the row that the table shows
   * @param options - undo: false for a row that another user has deleted
   * @since 1.4.0
   */
  removeRow(row: MODEL, options?: BroRemoveRowOptions): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.removeRow(row, options));
  }

  /**
   * Takes several rows out of the table together, as the selected ones, with one message and its undo.
   * @param rows - the rows that the table shows
   * @param options - undo: false for rows that another user has deleted
   * @since 1.5.0
   */
  removeRows(rows: MODEL[], options?: BroRemoveRowOptions): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.removeRows(rows, options));
  }

  /**
   * Shows the progress under a row while the page works on it, as while its server deletes it. removeRow() ends it, or the
   * state 'idle' after a failed request.
   * @param row - the row that the table shows
   * @param state - 'loading' or 'idle'
   * @param message - the message next to the paginator, as why the server has not deleted the row
   * @since 1.4.0
   */
  setRowState(row: MODEL, state: BroRowState, message?: string): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.setRowState(row, state, message));
  }

  /**
   * Shows a row in the place of another one, as after an edit that the server has not taken.
   * @param row - the row to show
   * @param previousRow - the row that the table shows
   * @since 1.4.0
   */
  updateRow(row: MODEL, previousRow: MODEL): void {
    this.ngZone.runOutsideAngular(() => this.tableBro?.updateRow(row, previousRow));
  }

  private createTableBro(cols: BroCol<MODEL>[], conf: BroConfig<MODEL>, tableId?: string) {
    const rows = this.rows();
    const theme = this.theme();
    // The first table renders in the element of the prerender, in place of its loading state
    const prerendered = !this.tableBro && this.elementRef.nativeElement.querySelector(':scope > table-bro');

    const tableBro = this.tableBro = (prerendered || document.createElement('table-bro')) as TableBroHTMLElement;

    this.appliedLoading = false;
    this.appliedFailed = false;

    // The new table starts without the selection of the previous one
    if (this.selected) {
      this.selected = false;
      this.ngZone.run(() => this.action.emit({action: events.selectionChangeEvent, selector: 'table-bro', data: {rows: []}}));
    }

    if (tableId) {
      tableBro.setAttribute('id', tableId);
    }

    if (theme !== undefined) {
      tableBro.theme = theme;
    }

    // The rows of the local mode render with the table; the server mode delivers them below, with their total
    this.deliveredRows = (!conf.server && rows?.length) ? rows : undefined;

    tableBro.configure({cols, rows: this.deliveredRows, conf});
    // The actions of a table in the row details of this one bubble through it: its outputs give only the own ones
    tableBro.addEventListener(events.actionEvent, (event: CustomEvent<BroActionDetail<MODEL>>) => {
      if ((<Element>event.target).closest('table-bro') === tableBro) {
        this.tableBroListener(event);
      }
    });

    // The element of the prerender is in its place already
    if (!prerendered) {
      this.elementRef.nativeElement.replaceChildren(tableBro);
    }

    this.appliedFilter = undefined;
    this.applyFilter(this.filter());

    this.deliverRows(rows);

    // A new table takes the state of the page too
    if (this.failed()) {
      this.fail();
    } else {
      this.applyLoading(this.loading());
    }
  }

  private applyFilter(filter: BroFilters<MODEL> | undefined) {
    if (!filter || filter === this.appliedFilter) {
      return;
    }

    this.appliedFilter = filter;

    dispatchAction(this.table(), events.filtersFilterEvent, filter);
  }

  private deliverRows(rows: MODEL[] | undefined | null) {
    // Rows without a value change nothing: the loading and the failure come with their own inputs
    if (!rows || rows === this.deliveredRows) {
      return;
    }

    this.deliveredRows = rows;

    // The rows answer the last query of the table, which gives their page size
    this.table().replaceRows(rows, {total: this.total(), emptyState: this.emptyState()});
  }

  /** A loading over the rows that the page still gives is a refresh; without rows it is the loading state. */
  private applyLoading(loading: boolean) {
    if (loading && this.rows()?.length) {
      this.table().setState('refreshing');
    } else if (loading) {
      this.table().setState('loading');
      // The table shows no rows now: the next rows are delivered, even the same array
      this.deliveredRows = undefined;
    } else if (this.appliedLoading) {
      this.table().setState('idle');
    }

    this.appliedLoading = loading;
  }

  private fail() {
    const tableBro = this.table();

    tableBro.setState('fail');
    this.appliedFailed = true;
    this.appliedLoading = false;
    this.retried = false;

    // A failed page of the server mode leaves the loaded rows in the table, with the pages that rowsToAppend added: the
    // rows of the page would replace them all. After any other failure the table shows no rows: the next ones are
    // delivered, even the same array
    if (!tableBro.querySelector('tr[data-row-number]')) {
      this.deliveredRows = undefined;
    }
  }

  /**
   * The failure, else the loading. The end of a failure shows the rows of the page again, also the same array, which no
   * new value of the rows brings; a loading that goes on keeps its refresh over them.
   */
  private applyState(failed: boolean, loading: boolean) {
    if (failed) {
      // The page may keep failed on through a retry: the end of its loading is the next failure
      if (!this.appliedFailed || (this.retried && !loading)) {
        this.fail();
      }

      return;
    }

    if (this.appliedFailed) {
      this.appliedFailed = false;
      this.deliverRows(this.rows());
    }

    this.applyLoading(loading);
  }

  /** The table, which the first effect creates before the others run. */
  private table(): TableBroHTMLElement {
    return <TableBroHTMLElement>this.tableBro;
  }

  private tableBroListener(event: CustomEvent<BroActionDetail<MODEL>>) {
    const detail = event.detail;

    if (detail.action === events.selectionChangeEvent) {
      this.selected = !!detail.data?.rows?.length;
    }

    /**
     * Pagination, Sorting or Filters change
     */
    if (detail.action === events.filtersServerLoadedEvent) {
      const query = <BroQuery<MODEL>>detail.data;

      this.retried = this.appliedFailed;

      this.ngZone.run(() => this.query.emit(query));
    } else {
      this.ngZone.run(() => this.action.emit(detail));
    }
  }
}
