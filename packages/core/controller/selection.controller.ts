import type {BroRowSlot}                         from '../model/row-slots';
import {appObject}                               from '../shared/app-objects';
import {selectionChangeEvent}                    from '../shared/events';
import type {BroUpdater}                         from '../shared/frame';
import {dispatchAction}                          from '../shared/interaction';
import {type BroRowSelection, setRowSelection}   from '../shared/row-features';
import type {BroContext}                         from '../types/context';
import type {BroRow}                             from '../types/table-bro';
import {BroSelectionToolbar}                     from '../view/features/selection/selection-toolbar.view';
import {type BroDataState, findRows, selectRows} from './state';

/**
 * Connects the selection of rows: tables with rowSelection that render afterwards have it. withRowSelection() of a skin
 * calls it, and so does a skin of your own with its checkbox. An application without the call does not carry its code.
 * @group Rendering helpers
 * @since 1.4.0
 * @phase input
 */
export function useRowSelection(): void {
  setRowSelection(BroSelectionController);
}

/**
 * The selection of the rows: the checkboxes of the rows and of the header change it, and the toolbar shows the actions of
 * the selected rows while there are any. The selection belongs to the rows by their keys, so it stays through a sort,
 * a search and a page.
 */
export class BroSelectionController implements BroRowSelection {
  private readonly state: BroDataState;

  /** The selection that the rows and the toolbar show. */
  private rendered: BroDataState['selection'];
  /** The toolbar of the selection, in the container of the toolbar. */
  private selectionToolbar: BroSelectionToolbar | null = null;
  /** The selection that the last event told. */
  private told: BroDataState['selection'];

  constructor(private readonly ctx: BroContext, private readonly update: BroUpdater, private readonly bodyCtrl: {renderLiveStatus(): void}) {
    this.state = ctx.state;
    this.rendered = this.told = ctx.state.selection;
  }

  /**
   * A checkbox changed. The one of a row selects the row or takes it out of the selection. The one of the header selects
   * the rows of its page, also when some of them are selected, and takes them out when all of them are.
   * @param target - the sender of the action: an element of a row, or the header
   * @phase input
   */
  onToggle(target: EventTarget | null): void {
    const slot = this.ctx.model.slots?.of(target);
    const slots = slot ? [slot] : this.pageSlots();
    const selected = slots.every(({key}) => this.state.selection.has(key));

    this.update('selection', {
      state: () => {
        const selection = new Map(this.state.selection);

        slots.forEach(({key, row}) => selected ? selection.delete(key) : selection.set(key, row));
        selectRows(this.ctx, selection);
      }
    });
  }

  /**
   * The button Select all of the toolbar adds the rows of the other pages to the selection: the rows that the search and
   * the filters leave, in the server mode the loaded ones.
   * @phase input
   */
  onSelectAll(): void {
    this.update('selection', {
      state: () => {
        const selection = new Map(this.state.selection);

        this.ctx.model.slots?.list.forEach(({key, row}) => selection.set(key, row));
        selectRows(this.ctx, selection);
      }
    });
  }

  /**
   * The rows of the application in place of the selection; no rows clear it, as the close button of the toolbar does.
   * @phase input
   */
  onSelectRows(rows: BroRow[]): void {
    this.update('selection', {
      state: () => selectRows(this.ctx, findRows(this.ctx, rows))
    });
  }

  /**
   * The checkbox of the header follows the rows of its page after each update; a new selection renders in the rows that it
   * changes, in the toolbar and for screen readers.
   * @phase render
   */
  renderSelection(): void {
    const {config, model, view} = this.ctx;
    const {selection, rows} = this.state;

    const pageSlots = this.pageSlots();
    const selectedOnPage = pageSlots.filter(({key}) => selection.has(key)).length;

    view.thead.renderSelection({
      checked: selectedOnPage > 0 && selectedOnPage === pageSlots.length,
      indeterminate: selectedOnPage > 0 && selectedOnPage < pageSlots.length,
      disabled: !pageSlots.length
    });

    const previous = this.rendered;

    if (selection === previous) {
      // A search or a loaded page has the same selection, but another number of rows to offer
      this.renderSelectAll();

      return;
    }

    this.rendered = selection;

    model.slots?.list.forEach(slot => {
      if (selection.has(slot.key) !== previous.has(slot.key)) {
        view.tbody.renderSelected(slot, selection.has(slot.key));
      }
    });

    // A new selection is the next step of the user after the toast of the previous one
    const toastFocused = !previous.size && view.regions.renderToast(null);
    const toolbarFocused = this.toolbar()?.render(this.selectedRows());

    this.renderSelectAll();

    // The focus was in the toolbar of the selection, which is gone: the checkbox of the header takes it
    if (toastFocused || toolbarFocused) {
      view.thead.focusSelection();
    }

    // New objects of the same rows, as after a refresh, are no news for a screen reader
    if (selection.size && selection.size === previous.size && [...selection.keys()].every(key => previous.has(key))) {
      return;
    }

    if (selection.size) {
      view.regions.announce(config.texts.toolbarSelection.title(selection.size));
    } else if (rows?.length) {
      this.bodyCtrl.renderLiveStatus();
    }
  }

  /**
   * The button Select all shows while rows are selected, on every page. The server mode counts and selects the rows of
   * its loaded pages.
   * @phase render
   */
  private renderSelectAll(): void {
    const {config, model, view} = this.ctx;
    const {selection} = this.state;
    const slots = model.slots?.list ?? [];

    // The button had the focus and is gone: the checkbox of the header takes it
    if (this.toolbar()?.renderSelectAll((selection.size && slots.length) ? config.texts.toolbarSelection.all(slots.length) : null)) {
      view.thead.focusSelection();
    }
  }

  /**
   * Tells the application the new selection, once for each change: of the user, of the application or of new rows.
   * @phase events
   */
  dispatchChange(): void {
    if (this.state.selection !== this.told) {
      this.told = this.state.selection;

      dispatchAction(this.ctx.host, selectionChangeEvent, {rows: this.selectedRows()});
    }
  }

  /**
   * The toolbar of the selection; a table without a toolbar has none.
   * @phase render
   */
  private toolbar(): BroSelectionToolbar | null {
    const {toolbarContainer} = this.ctx.view;

    if (toolbarContainer && this.selectionToolbar?.container !== toolbarContainer) {
      this.selectionToolbar = new BroSelectionToolbar(this.ctx, toolbarContainer);
    }

    return this.selectionToolbar;
  }

  /**
   * The selected rows of the application, in the order of their selection.
   * @phase state
   */
  private selectedRows(): BroRow[] {
    return [...this.state.selection.values()].map(appObject);
  }

  /**
   * The rows of the current page, the ones that the checkbox of the header selects.
   * @phase state
   */
  private pageSlots(): BroRowSlot[] {
    const {pageStart, pageEnd} = this.state.pagination;

    return this.ctx.model.slots?.list.slice(pageStart, pageEnd) ?? [];
  }
}
