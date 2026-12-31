import {appObject}                                            from '../../../shared/app-objects';
import {toolbarSelectionAllEvent, toolbarSelectionCloseEvent} from '../../../shared/events';
import {dispatchAction, keepFocus}                            from '../../../shared/interaction';
import type {BroContext}                                      from '../../../types/context';
import type {BroRow, BroRowsActionData}                       from '../../../types/table-bro';
import type {BroTableToolbarContainer}                        from '../../dom/table-toolbar-container/table-toolbar-container.view';

/**
 * The toolbar of the selection in place of the line of the toolbar: the number of the selected rows, the buttons of the
 * application for them and the button that clears the selection.
 */
export class BroSelectionToolbar {
  /** The toolbar while rows are selected, and its buttons as it got them. */
  private selection: {el: HTMLElement; buttons: string} | null = null;

  constructor(protected readonly ctx: BroContext, readonly container: BroTableToolbarContainer) {
  }

  /**
   * Shows the toolbar for the selected rows. Without selected rows the line comes back as it was, the search with its text.
   * @param rows - the selected rows of the application
   * @returns whether the focus was in a toolbar of the selection that went
   */
  render(rows: BroRow[]): boolean {
    const {config} = this.ctx;

    if (!rows.length) {
      const el = this.selection?.el;
      const focused = !!el?.contains(el.ownerDocument.activeElement);

      el?.remove();
      this.selection = null;
      this.container.setSelection(null);

      return focused;
    }

    const {buttons: buttonsConfig = []} = config.components.toolbarSelection ?? {};
    const title = config.texts.toolbarSelection.title(rows.length);
    const buttons = JSON.stringify((typeof buttonsConfig === 'function') ? buttonsConfig(rows) : buttonsConfig);

    // The same buttons stay, with their focus and their tooltips
    if (this.selection?.buttons === buttons) {
      this.selection.el.setAttribute('selection', title);

      return false;
    }

    const previous = this.selection?.el;
    const el = this.container.createToolbarMain(buttons, (toolbar, action) => this.dispatch(toolbar, action));

    // The attribute carries the title: a title attribute would show a native tooltip over the whole toolbar
    el.setAttribute('selection', title);
    this.selection = {el, buttons};

    // The new toolbar has the button Select all of the previous one from its start: the focus may be in it
    const selectAll = previous?.getAttribute('select-all');

    if (selectAll) {
      el.setAttribute('select-all', selectAll);
    }

    if (previous) {
      keepFocus(previous, () => {
        previous.replaceWith(el);

        return el;
      });
    } else {
      this.container.el.prepend(el);
    }

    this.container.setSelection(el);

    return false;
  }

  /**
   * The button that selects the rows of all the pages: the skin renders it by the attribute select-all, its title.
   * @param title - the title of the button; null takes the button away
   * @returns whether the focus was in the button that went
   */
  renderSelectAll(title: string | null): boolean {
    const el = this.selection?.el;

    if (!el || el.getAttribute('select-all') === title) {
      return false;
    }

    if (title !== null) {
      el.setAttribute('select-all', title);

      return false;
    }

    const {activeElement} = el.ownerDocument;
    const focused = el.contains(activeElement) && !!activeElement!.closest('.bro-toolbar-select-all');

    el.removeAttribute('select-all');

    return focused;
  }

  /** An action of the application comes with the selected rows. */
  private dispatch(toolbar: HTMLElement, action: string): void {
    if ([toolbarSelectionAllEvent, toolbarSelectionCloseEvent].includes(action)) {
      dispatchAction(toolbar, action);
    } else {
      // The action has no cell of its own: its data is the rows alone
      dispatchAction(toolbar, action, <BroRowsActionData>{rows: [...this.ctx.state.selection.values()].map(appObject)});
    }
  }
}
