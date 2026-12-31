import type {BroEditingToast}             from '../../shared/inline-editing';
import {selectors}                        from '../../table-bro-selectors';
import type {BroContext}                  from '../../types/context';
import type {BroPaginatorOptions}         from '../../types/pagination';
import type {BroView}                     from '../../types/view';
import {type BroShownToast, BroToastView} from '../features/toast/toast.view';
import {BroTableContainer}                from './table-container/table-container.view';
import {BroTableHeaderContainer}          from './table-container/table-header-container/table-header-container.view';
import {BroTablePaginatorContainer}       from './table-paginator-container/table-paginator-container.view';
import {BroTableToolbarContainer}         from './table-toolbar-container/table-toolbar-container.view';

/**
 * The regions of the table in the host, in their order: the toolbar, the table for screen readers with the header in
 * it, the live region of screen readers, and the paginator, which comes with the rows. The body comes into the table container with the rows too
 * (BroController.mount).
 */
export class BroTableRegions implements BroView {
  /** The live region of the table: screen readers say its text, as the states of the table. */
  private liveStatus!: HTMLElement;
  /** The toast in the line of the paginator while it shows. */
  private toast: BroToastView | null = null;
  /** The container of the paginator, which holds the toast. */
  private paginatorContainer!: HTMLElement;

  constructor(protected readonly ctx: BroContext) {
  }

  /** The toolbar and the table for screen readers with the header, at the render of the element. */
  render(): void {
    const {config, host, view} = this.ctx;

    // toolbar: false renders no toolbar: nothing else reads it
    if (config.toolbar !== false) {
      const toolbarContainer = new BroTableToolbarContainer(this.ctx);

      view.toolbarContainer = toolbarContainer;
      host.append(toolbarContainer.render());
    }

    const tableContainer = new BroTableContainer(this.ctx);

    view.tableContainer = tableContainer;
    host.append(tableContainer.render());

    const headerContainer = new BroTableHeaderContainer(this.ctx);

    view.headerContainer = headerContainer;
    tableContainer.el.append(headerContainer.render());

    this.liveStatus = this.ctx.dom.createElement('div');
    this.liveStatus.className = `${selectors.liveStatus} ${selectors.visuallyHidden}`;
    this.liveStatus.setAttribute('role', 'status');
    this.liveStatus.setAttribute('aria-atomic', 'true');
    host.append(this.liveStatus);
  }

  /**
   * Has screen readers say a text: the state of the table, the loading of row details or the number of the selected rows.
   * An empty text says nothing, and leaves the toast that shows, as new rows after a deletion come with it.
   */
  announce(text: string): void {
    const status = text || this.toast?.text || '';

    // The same text again would be said twice
    if (this.liveStatus.textContent !== status) {
      this.liveStatus.textContent = status;
    }
  }

  /**
   * Shows a toast in the line of the paginator in place of the shown one, or hides it.
   * @param toast - the toast, or null to hide the shown one
   * @param close - hides the toast, at its action or at the end of its time
   * @returns whether the focus was in the toast that went
   */
  renderToast(toast: BroShownToast | null, close: () => void = () => undefined): boolean {
    const focused = !!this.toast?.unrender();

    this.toast = null;

    if (toast) {
      this.toast = new BroToastView(this.ctx, toast, close);
      this.paginatorContainer.prepend(this.toast.render());
    }

    this.announce('');

    return focused;
  }

  /**
   * Shows a toast of Inline Editing.
   * @param toast - the toast
   * @returns hides this toast while it is the shown one
   */
  showToast(toast: BroEditingToast): () => void {
    this.renderToast(toast, () => hide());

    const shown = this.toast;
    const hide = () => {
      if (this.toast === shown) {
        this.renderToast(null);
      }
    };

    return hide;
  }

  /** The paginator after the table: it renders with the pagination of the rows. */
  renderPaginator(options: BroPaginatorOptions): void {
    this.paginatorContainer = new BroTablePaginatorContainer(this.ctx).render(options);
    this.ctx.host.append(this.paginatorContainer);
  }
}
