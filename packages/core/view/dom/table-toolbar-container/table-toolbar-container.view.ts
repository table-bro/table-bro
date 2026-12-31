import {actionEvent, toolbarEvent, toolbarSearchCloseEvent, toolbarSearchOpenEvent} from '../../../shared/events';
import {classAttr}                                                                  from '../../../shared/html';
import {dispatchAction}                                                             from '../../../shared/interaction';
import {selectors}                                                                  from '../../../shared/shared-selectors';
import type {BroContext}                                                            from '../../../types/context';
import type {BroConfiguredElement, BroEventDetail}                                  from '../../../types/table-bro';
import type {BroView}                                                               from '../../../types/view';
import {BroToolbarSearch}                                                           from './toolbar/toolbar-search.view';

export class BroTableToolbarContainer implements BroView {
  template(): string {
    return `
      <div class="${selectors.toolbarContainer}">
        <div ${classAttr(this.ctx.config.css.shadow?.className, selectors.toolbarShadow)}></div>
      </div>`;
  }

  el!: HTMLElement;

  /** The line of the toolbar: the main one, the search or the one of a module. It keeps its place, hidden, under the selection. */
  private line!: HTMLElement;
  /** The place of the button that had the focus before replace() among the ones of the toolbar, which is rendered anew after it. */
  private openerIndex: number = -1;
  /** The line is the toolbar of a module, which shows over a selection too. */
  private replaced: boolean = false;
  /** The toolbar of the selection, in place of the line while rows are selected. */
  private selection: HTMLElement | null = null;
  private toolbarSearch: BroToolbarSearch | null = null;

  constructor(protected readonly ctx: BroContext) {
  }

  events() {
    this.ctx.host.addEventListener(actionEvent, event => {
      const detail = (<CustomEvent<BroEventDetail>>event).detail;

      // The search of a table in the row details of this one is not the search of this toolbar
      if ((<Element>event.target).closest('table-bro') !== this.ctx.host) {
        return;
      }

      if (detail.action === toolbarSearchOpenEvent) {
        this.showToolbarSearch();
      } else if (detail.action === toolbarSearchCloseEvent) {
        this.hideToolbarSearch();
      }
    }, {signal: this.ctx.signal});
  }

  render(): HTMLElement {
    this.el = this.ctx.dom.createFromHTML(this.template());

    this.appendToolbarMain();

    this.events();

    return this.el;
  }

  showToolbarSearch() {
    this.toolbarSearch = new BroToolbarSearch(this.ctx);

    const search = this.toolbarSearch.render();

    this.renderLine(search);

    // After the insertion: an Angular element writes the classes of its component into its class attribute when it connects
    search.classList.add('bro-toolbar', 'bro-toolbar-search');

    this.toolbarSearch.focus();
  }

  hideToolbarSearch() {
    if (!this.toolbarSearch) {
      return;
    }

    const {toolbarSearch} = this;

    this.toolbarSearch = null;

    // The focus was in the search, which is gone: it returns to the search button that opened it
    const toolbarMain = this.appendToolbarMain();

    toolbarSearch.unrender();
    toolbarMain.querySelector<HTMLElement>('.bro-toolbar-button-search')?.focus();
  }

  /**
   * Takes the toolbar of the selection in place of the line, which waits hidden, or gives the place back to the line.
   * @param selection - the toolbar of the selection, or null without selected rows
   */
  setSelection(selection: HTMLElement | null): void {
    this.selection = selection;
    this.renderVisible();
  }

  /**
   * Prepares the main toolbar element of the skin, of the table or of its selection.
   * @param buttons - its buttons, as JSON
   * @param dispatch - sends the action of a button of the element
   */
  createToolbarMain(buttons: string, dispatch: (toolbar: HTMLElement, action: string) => void): HTMLElement {
    const {config, dom} = this.ctx;
    const broToolbarMain: HTMLElement & BroConfiguredElement = dom.createElement(config.components.toolbarMain.selector);

    broToolbarMain.config = config;

    broToolbarMain.setAttribute('buttons', buttons);

    broToolbarMain.addEventListener(toolbarEvent, (event: Event) => dispatch(broToolbarMain, (<CustomEvent>event).detail));

    return broToolbarMain;
  }

  /**
   * Shows a toolbar of a module in the place of the main one, of the search or of the selection, as the one of a new row.
   * @param toolbar - the toolbar element
   */
  replace(toolbar: HTMLElement): void {
    this.openerIndex = this.buttons().indexOf(<HTMLElement>this.ctx.dom.document.activeElement);
    this.toolbarSearch?.unrender();
    this.toolbarSearch = null;
    this.replaced = true;
    this.renderLine(toolbar);
  }

  /**
   * The main toolbar comes back in the place of the one of replace().
   * @param focus - gives the focus to the button that had it before replace()
   */
  restore(focus: boolean): void {
    if (this.replaced) {
      this.replaced = false;
      this.appendToolbarMain();

      if (focus) {
        this.buttons()[this.openerIndex]?.focus({preventScroll: true});
      }
    }
  }

  private buttons(): HTMLElement[] {
    return Array.from(this.el.querySelectorAll<HTMLElement>('button, a'));
  }

  private appendToolbarMain(): HTMLElement {
    const {config} = this.ctx;

    // The toolbar of a skin has only its search unless the config gives it buttons
    const toolbarMain = this.createToolbarMain(JSON.stringify(config.components.toolbarMain.buttons ?? []), dispatchAction);

    toolbarMain.setAttribute('title', config.toolbarTitle);

    this.renderLine(toolbarMain);

    return toolbarMain;
  }

  /** Puts a line of the toolbar in place of the previous one; under a selection it waits hidden. */
  private renderLine(line: HTMLElement): void {
    if (this.line) {
      this.line.replaceWith(line);
    } else {
      this.el.prepend(line);
    }

    this.line = line;

    this.renderVisible();
  }

  /** One of the two shows: the toolbar of the selection over the line, and the one of a module over both. */
  private renderVisible(): void {
    const {line, replaced, selection} = this;

    line.style.display = (selection && !replaced) ? 'none' : '';

    if (selection) {
      selection.style.display = replaced ? 'none' : '';
    }
  }
}
