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

  /** The line of the toolbar without a selection: the main one or the search. It keeps its place, hidden, under the selection. */
  private line!: HTMLElement;
  /** The toolbar of the selection is in place of the line. */
  private lineHidden: boolean = false;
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

  /** The line of the toolbar waits hidden while the toolbar of the selection is in its place. */
  hideLine(hidden: boolean): void {
    this.lineHidden = hidden;
    this.line.style.display = hidden ? 'none' : '';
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

    if (this.lineHidden) {
      line.style.display = 'none';
    }
  }
}
