import {BroController}                                                                                                                                                                                                                              from './controller/controller';
import {copyRows, setRowNumbers}                                                                                                                                                                                                                    from './controller/state';
import {copyAppObject}                                                                                                                                                                                                                              from './shared/app-objects';
import {resolveConfig}                                                                                                                                                                                                                              from './shared/config';
import {createContext}                                                                                                                                                                                                                              from './shared/context';
import {selectionChangeEvent}                                                                                                                                                                                                                       from './shared/events';
import {BroHTMLElement}                                                                                                                                                                                                                             from './shared/html';
import {dispatchAction}                                                                                                                                                                                                                             from './shared/interaction';
import {getRowContextMenu, getRowSelection, reportMissingElement}                                                                                                                                                                                   from './shared/row-features';
import {selectors as sharedSelectors}                                                                                                                                                                                                               from './shared/shared-selectors';
import {getSkin}                                                                                                                                                                                                                                    from './shared/skins';
import {selectors}                                                                                                                                                                                                                                  from './table-bro-selectors';
import type {BroAddRowOptions, BroAppendRowsOptions, BroCol, BroConfigureOptions, BroEventDetail, BroRemoveRowOptions, BroReplaceRowsOptions, BroResolvedConfig, BroRow, BroRowEditData, BroRowState, BroTableState, BroToast, TableBroHTMLElement} from './types/table-bro';
import type {BroUserTheme}                                                                                                                                                                                                                          from './types/theme';
import {BroTableHTMLCellComponent}                                                                                                                                                                                                                  from './view/dom/table-container/table-body-container/scrolling-container/table/tbody/tr/td/content/bro-table-html-cell';
import {renderedTables}                                                                                                                                                                                                                             from './view/dom/table-container/table-body-container/scrolling-container/table/tbody/tr/td/content/td-content.view';
import {BroTableRegions}                                                                                                                                                                                                                            from './view/dom/table-regions.view';
import {BroDetailsButton, detailsButtonSelector}                                                                                                                                                                                                    from './view/features/details/details-button.view';

/*
 * © Table, Bro. 2025
 */
export class TableBro extends BroHTMLElement implements TableBroHTMLElement {
  static get observedAttributes(): string[] {
    return ['theme'];
  }

  /** init() was called: the table can render. */
  private initialized = false;

  // configure() sets them before the first render
  private cols!: BroCol[];
  private config!: BroResolvedConfig;

  /** The rows from init before the render; at render they move to ctx.state. */
  private readonly pendingInit: {rows?: BroRow[]} = {};

  /** The calls of the application before the first render, in their order: the render applies them after it. */
  private pendingCalls: ((controller: BroController) => void)[] = [];

  private controller: BroController | null = null;

  /** The lifecycle of the current connection; its signal becomes ctx.signal. */
  private lifecycle!: AbortController;

  /** The class of the skin that the last render put on the host. */
  private skinClass: string | null = null;
  /** The first render waits for the fonts of the document. */
  private waitingForFonts: boolean = false;
  /** The inline size of the shadow of the application, kept while a table without shadows has 0 there. */
  private appShadowSize: string | null = null;

  constructor() {
    super();

    // A theme property set before the element was defined shadows the setter: the value is applied again
    if (Object.prototype.hasOwnProperty.call(this, 'theme')) {
      const theme: BroUserTheme | null = this.theme;

      delete (this as {theme?: BroUserTheme | null}).theme;

      this.theme = theme;
    }
  }

  /**
   * The theme of this table: 'light', 'dark', or 'auto'. null returns the theme from config.theme.
   * The property reflects the theme attribute; the library itself does not write the attribute.
   */
  get theme(): BroUserTheme | null {
    return <BroUserTheme | null>this.getAttribute('theme');
  }

  set theme(value: BroUserTheme | null) {
    if (value === null || value === undefined) {
      this.removeAttribute('theme');
    } else {
      this.setAttribute('theme', value);
    }
  }

  connectedCallback(): void {
    // the browser calls this method when the element is added to the document
    // (it may be called many times if the element is added and removed many times)

    // Before init() there is nothing to render; a table moved in the DOM keeps its regions and subscriptions
    if (!this.initialized || this.isRendered()) {
      return;
    }

    this.renderSafely();
  }

  disconnectedCallback(): void {
    // the browser calls this method when the element is removed from the document
    // (it may be called many times if the element is added and removed many times)

    // A move calls disconnectedCallback and connectedCallback in one task, so the release waits for a microtask
    queueMicrotask(() => {
      if (!this.isConnected) {
        this.release();
      }
    });
  }

  attributeChangedCallback(name: string, _oldValue: string | null, value: string | null): void {
    // called when one of the attributes listed above changes
    if (name === 'theme' && this.controller) {
      this.controller.ctx.themeService.setExplicitTheme(<BroUserTheme | null>value);
    }
  }

  /**
   * Builds the table from its columns, its first rows and its config; a call again builds it anew. Without rows the table
   * shows its loading state until replaceRows() or setState().
   */
  configure<T extends object>(options: BroConfigureOptions<T>): void {
    // The table reads the fields of the rows of any type by the names of its columns
    const rows = <BroRow[] | undefined>options.rows;

    ({cols: this.cols, config: this.config} = resolveTable(this, options));

    // A copy: the row numbers below must not change the application rows
    if (rows) {
      this.pendingInit.rows = copyRows(rows);
    }

    if (this.config.rowCounter && this.pendingInit.rows?.length) {
      this.pendingInit.rows = setRowNumbers(this.pendingInit.rows);
    }

    // The calls before a new configure() belong to the table it replaces
    this.pendingCalls = [];
    this.initialized = true;

    // A connected table renders now; one created in markup waited for configure()
    if (this.isConnected) {
      this.renderSafely();
    }
  }

  /** Replaces the rows of the table; the server mode passes the total of the query and the state of an empty answer. */
  replaceRows<T extends object>(rows: T[], options: BroReplaceRowsOptions = {}): void {
    if (!Array.isArray(rows)) {
      throw new TypeError('[table-bro] replaceRows() takes an array of rows.');
    }

    const delivered = [...<BroRow[]>rows];

    this.call('replaceRows', controller => controller.onReplaceRows(delivered, options));
  }

  /** Appends the rows of the answer to the last load intent of the table: its page and its page size. */
  appendRows<T extends object>(rows: T[], options: BroAppendRowsOptions): void {
    if (!Array.isArray(rows)) {
      throw new TypeError('[table-bro] appendRows() takes an array of rows.');
    }

    const delivered = [...<BroRow[]>rows];

    this.call('appendRows', controller => controller.onAppendRows(delivered, options));
  }

  /** Sets the state of the table: loading without rows, refreshing over its rows, a failure, or idle, which ends a refresh. */
  setState(state: BroTableState): void {
    this.call('setState', controller => controller.onSetState(state));
  }

  /** Selects the given rows of the table with rowSelection in place of its selection; an empty array clears it. */
  selectRows<T extends object>(rows: T[]): void {
    if (!Array.isArray(rows)) {
      throw new TypeError('[table-bro] selectRows() takes an array of rows.');
    }

    const selected = [...<BroRow[]>rows];

    this.call('selectRows', controller => controller.onSelectRows(selected));
  }

  /** Shows a toast in the line of the paginator, as after a deletion with its Undo; null hides it. */
  showToast(toast: BroToast | null): void {
    if (toast && typeof toast.text !== 'string') {
      throw new TypeError('[table-bro] showToast() takes a toast with a text, or null.');
    }

    this.call('showToast', controller => controller.onShowToast(toast));
  }

  /** Replaces one row of the application by another in its place, as after a change of another user. */
  updateRow<T extends object>(row: T, previousRow: T): void {
    this.call('updateRow', controller => controller.onUpdateRow(<BroRow>row, <BroRow>previousRow));
  }

  /** Refuses an edit: its cell takes the previous value back and shows the error. */
  rejectEdit<T extends object>(edit: BroRowEditData<T>, errors: Record<string, string> = {}, message?: string): void {
    this.call('rejectEdit', controller => controller.onRejectEdit(<BroRowEditData><unknown>edit, errors, message));
  }

  /** Opens the draft of a new row under the header. */
  openRowDraft(): void {
    this.call('openRowDraft', controller => controller.onOpenRowDraft());
  }

  /** Ends the saving of the draft: the row joins the table, and the draft closes. */
  addRow<T extends object>(row: T, options: BroAddRowOptions = {}): void {
    this.call('addRow', controller => controller.onAddRow(<BroRow>row, options));
  }

  /** Takes a row of the application out of the table, as after the server deleted it. */
  removeRow<T extends object>(row: T, options: BroRemoveRowOptions = {}): void {
    this.call('removeRow', controller => controller.onRemoveRow(<BroRow>row, options));
  }

  /** Takes several rows of the application out of the table together, as the selected ones. */
  removeRows<T extends object>(rows: T[], options: BroRemoveRowOptions = {}): void {
    if (!Array.isArray(rows)) {
      throw new TypeError('[table-bro] removeRows() takes an array of rows.');
    }

    this.call('removeRows', controller => controller.onRemoveRows(<BroRow[]>rows, options));
  }

  /** The state of one row: the progress under it while the application works on it, as while its server deletes it. */
  setRowState<T extends object>(row: T, state: BroRowState, message?: string): void {
    this.call('setRowState', controller => controller.onSetRowState(<BroRow>row, state, message));
  }

  /** Refuses the draft: it stays open and shows the errors by the fields of the row, or a message of its own. */
  rejectRow(errors: Record<string, string> = {}, message?: string): void {
    this.call('rejectRow', controller => controller.onRejectRow(errors, message));
  }

  /**
   * Hands a call to the controller; a table that has not rendered yet keeps it for its first render. A call before
   * configure() has no table to go to.
   */
  private call(method: string, apply: (controller: BroController) => void): void {
    if (!this.initialized) {
      throw new Error(`[table-bro] ${method}() before configure(): configure the table first.`);
    }

    if (this.controller) {
      apply(this.controller);
    } else {
      this.pendingCalls.push(apply);
    }
  }

  private renderSafely(): void {
    // The first render waits for the fonts that the document loads now: the table measures its titles and values with
    // the fonts it shows them in, else a web font that comes later cuts them by a few pixels
    if (!this.isRendered() && document.fonts?.status === 'loading') {
      if (!this.waitingForFonts) {
        this.waitingForFonts = true;

        document.fonts.ready.then(() => {
          this.waitingForFonts = false;

          if (this.isConnected && !this.isRendered()) {
            this.renderSafely();
          }
        });
      }

      return;
    }

    try {
      this.render();
    } catch (error) {
      // The controller of this render shows the fail state and tells the application; an earlier failure is only reported
      if (this.isRendered()) {
        this.controller?.failRender(error);
      } else {
        reportError(error);
      }
    }
  }

  /** Whether the regions and subscriptions of the last render are alive. */
  private isRendered(): boolean {
    return !!this.controller && !this.lifecycle.signal.aborted;
  }

  /** Releases the subscriptions and animations of the last render. */
  private release(): void {
    if (!this.isRendered()) {
      return;
    }

    this.lifecycle.abort();

    this.controller?.dispose();
  }

  private events(controller: BroController): void {
    this.addEventListener('bro-action', event => {
      // The actions of a table in the row details of this one bubble through it: they are not its own
      if ((<Element>event.target).closest('table-bro') === this) {
        controller.onDelegateEvents(<CustomEvent<BroEventDetail>>event);
      }
    }, {signal: controller.ctx.signal});
  }

  private render(): void {
    // The rows from init at the first render, the current rows when connected again
    const rows = (this.pendingInit.rows !== undefined) ? this.pendingInit.rows : this.controller?.ctx.state.sourceRows;

    this.pendingInit.rows = undefined;

    // The table of the browser continues the CSS animations of the prerender, as its progress bar
    const prerenderAnimations = this.hasAttribute(selectors.prerenderAttribute) ? animationStartTimes(this) : null;

    // A new render starts without a selection, as without a sort and filters
    const selected = !!this.controller?.ctx.state.selection.size;

    // A table rendered again after its release starts from an empty host, without the controller of its last render:
    // a render that fails before its new controller is only reported, not shown by the released one
    this.release();
    this.controller = null;
    this.replaceChildren();

    // The table of a prerender keeps no shadow size of the prerender, which is no one of the application
    if (this.hasAttribute(selectors.prerenderAttribute)) {
      this.removeAttribute(selectors.prerenderAttribute);
      this.style.removeProperty('--bro-shadow-size');
    }

    // The host keeps the classes of the application: only the class of the skin changes
    if (this.skinClass) {
      this.classList.remove(this.skinClass);
    }

    this.skinClass = this.config.skin;

    // A table without shadows keeps the shadow size of the application for a later render with them (renderTable)
    if (this.appShadowSize !== null) {
      this.style.setProperty('--bro-shadow-size', this.appShadowSize);
      this.appShadowSize = null;
    }

    if (!this.config.shadowsEnabled) {
      this.appShadowSize = this.style.getPropertyValue('--bro-shadow-size');
    }

    this.lifecycle = new AbortController();

    const controller = createController(this, this.cols, this.config, this.lifecycle.signal);
    const {ctx} = controller;

    // A table in the row details of another one fits its values to the widths of that table
    renderedTables.set(this, ctx);

    this.controller = controller;

    if (this.config.debug) {
      // The instance context for debugging: document.querySelector('table-bro')[Symbol.for('table-bro:debug')]
      Reflect.set(this, Symbol.for('table-bro:debug'), ctx);
    }

    /** The regions of the table with the rows from init */
    renderRegions(controller, rows);

    if (prerenderAnimations) {
      continueAnimations(this, prerenderAnimations);
    }

    /** Attach events */
    this.events(controller);

    // The application learns that its selected rows are not selected any more
    if (selected) {
      dispatchAction(this, selectionChangeEvent, {rows: []});
    }

    /** The calls of the application before the first render, in their order */
    const calls = this.pendingCalls;

    this.pendingCalls = [];
    calls.forEach(apply => apply(controller));
  }
}

safeDefine('table-bro', TableBro);

/* DOM */
safeDefine(detailsButtonSelector, BroDetailsButton);
safeDefine('bro-table-html-cell', BroTableHTMLCellComponent);

/**
 * The columns and the config of a table from the options of configure(): copies of the columns of the application with
 * the column of the row numbers, and the config of the skin with the one of the application over it. The element gets an
 * id and the name of its instance unless it has them.
 * @param element - the <table-bro> element
 * @param options - the options of configure()
 * @param prerender - the table is of the server render
 */
function resolveTable<T extends object>(element: HTMLElement, options: BroConfigureOptions<T>, prerender = false): {cols: BroCol[]; config: BroResolvedConfig} {
  const conf = options.conf;

  // Copies: the table never changes the application columns; cells and events get them back
  const cols = (<BroCol[]>options.cols).map(col => copyAppObject(col));

  // A table cannot start without a skin
  if (!conf?.skin) {
    throw new Error('[table-bro] conf.skin is required. Pass the name of a registered skin, for example configure({cols, conf: {skin: \'mat\'}}).');
  }

  const skinConfig = getSkin(conf.skin);

  if (!skinConfig) {
    throw new Error(`[table-bro] The skin "${conf.skin}" is not registered. Import the skin package, call provideTableBroMatSkin() for the skin mat, or call registerSkin() before configure(). If the skin is registered, check that the page loads one copy of table-bro: each copy has its own skin registry.`);
  }

  const config = resolveConfig(skinConfig, conf);

  // A table shows its rows without an optional feature whose element the skin does not have, or whose code is not
  // connected; the prerender needs only the element
  if (config.rowSelection && !(config.components.checkbox ? (prerender || getRowSelection()) : reportMissingElement(config.skin, 'rowSelection', 'checkbox'))) {
    config.rowSelection = false;
  }

  if (config.rowContextMenu && !(config.components.rowContextMenu ? (prerender || getRowContextMenu()) : reportMissingElement(config.skin, 'rowContextMenu', 'rowContextMenu'))) {
    delete config.rowContextMenu;
  }

  if (config.rowCounter) {
    cols.unshift({
      title: config.texts.rowCounter,
      name: selectors.rowCounter,
      className: 'bro-col_text-left bro-cell-number',
      sortKey: selectors.rowCounter
    });
  }

  // The checkboxes are the first column, before the row numbers
  if (config.rowSelection) {
    cols.unshift({
      title: '',
      name: selectors.rowSelection,
      className: 'bro-cell-selection',
      // The skin gives its checkbox; its optional element comes with withRowSelection()
      component: {selector: config.components.checkbox!.selector}
    });
  }

  // The buttons of the details in the last column stay at the right edge of the table
  const last = cols.at(-1);
  const detailsLast = !!last && (typeof last.component === 'string' ? last.component : last.component?.selector) === detailsButtonSelector;

  if (detailsLast) {
    last.className = [last.className, 'bro-col_text-right', sharedSelectors.detailsColumn].filter(Boolean).join(' ');
  }

  // The buttons More of the context menu of the rows are the last column, or the one before the buttons of the details
  if (config.rowContextMenu && config.rowContextMenu.moreButton !== false) {
    cols.splice(detailsLast ? -1 : cols.length, 0, {
      title: '',
      name: selectors.rowContextMenu,
      className: 'bro-col_text-right bro-cell-row-context-menu',
      component: {selector: config.components.button.selector}
    });
  }

  if (!element.getAttribute('id')) {
    element.setAttribute('id', `table-bro-${randomName()}`);
  }

  // A page that replaces a table may hold the old one with the same id for a moment, as the @if of Angular does: the rules
  // of the column widths find this table by its instance as well, so the ones of the old table never size it
  if (!element.hasAttribute(selectors.instanceAttribute)) {
    element.setAttribute(selectors.instanceAttribute, randomName());
  }

  return {cols, config};
}

/**
 * The controller of a table in its empty element, which gets the class of the skin.
 * @param element - the <table-bro> element, empty
 * @param cols - the columns of the table
 * @param config - the config of the table
 * @param signal - the lifecycle of the render
 */
function createController(element: HTMLElement, cols: BroCol[], config: BroResolvedConfig, signal: AbortSignal): BroController {
  element.classList.add(config.skin);

  // A table without shadows has no room for them in the CSS of its skin either, as in its script (resolveStyles)
  if (!config.shadowsEnabled) {
    element.style.setProperty('--bro-shadow-size', '0px');
  }

  /**
   * Instance context. Its theme service subscribes to system theme changes in case of `auto` theme
   * and, with the `theme` attribute, adds the theme class to the host after the skin class above.
   */
  return new BroController(createContext(element, cols, config, signal));
}

/**
 * Renders the regions of a table: the toolbar, the table for screen readers with the header, the body and the paginator
 * with the rows.
 * @param controller - the controller of the table
 * @param rows - the rows of the body; without them the loading state
 */
function renderRegions(controller: BroController, rows: BroRow[] | null | undefined): void {
  const {ctx} = controller;

  /** The toolbar, and the table for screen readers with the header */
  ctx.view.regions = new BroTableRegions(ctx);
  ctx.view.regions.render();

  /** Table body and paginator with the rows from init */
  controller.mount(rows);
}

/**
 * The start times of the CSS animations of an element and its descendants on the timeline of the document, by the names
 * of the animations.
 * @param element - the element
 */
function animationStartTimes(element: HTMLElement): Map<string, CSSNumberish> {
  return new Map(element.getAnimations({subtree: true})
    .filter(animation => animation instanceof CSSAnimation && animation.startTime !== null)
    .map(animation => [(<CSSAnimation>animation).animationName, <CSSNumberish>animation.startTime]));
}

/**
 * Continues CSS animations in the new elements of a rendered element: an animation of a name of startTimes starts at
 * that time, so it shows the phase that the animation of its previous element shows, instead of its start.
 * @param element - the rendered element
 * @param startTimes - the start times of the animations of its previous elements by their names
 */
function continueAnimations(element: HTMLElement, startTimes: Map<string, CSSNumberish>): void {
  element.getAnimations({subtree: true}).forEach(animation => {
    if (animation instanceof CSSAnimation && startTimes.has(animation.animationName)) {
      animation.startTime = <CSSNumberish>startTimes.get(animation.animationName);
    }
  });
}

/**
 * Renders a <table-bro> element of a server DOM in the loading state of its columns and config, as the prerender of a
 * framework does: the regions of the table, the elements of its skin, which the server render of the framework renders
 * then, and the heights of the skin in CSS. It measures and animates nothing and leaves nothing running. In the browser
 * configure() on the same element renders the table in its place, at the same height. The table creates its nodes in the
 * document of the element: the render needs no global document. The custom elements of a skin render where the window of
 * that document has a registry of custom elements: the skin defines them in it (BroSkinConfig.defineElements).
 * @param element - the <table-bro> element of the server DOM, empty
 * @param options - the columns and the config of configure(); the rows wait for the browser
 * @group Rendering helpers
 */
export function prerenderTableBro<T extends object>(element: HTMLElement, options: BroConfigureOptions<T>): void {
  const {cols, config} = resolveTable(element, options, true);
  const registry = element.ownerDocument.defaultView?.customElements;

  // The module of a skin defines its elements only in the browser: a server DOM with custom elements gets them here
  if (registry) {
    getSkin(config.skin)?.defineElements?.(registry);
  }

  // A server DOM has no layout to measure either: the columns take the widths of the CSS, as with autoColumnWidth: false
  config.prerender = true;
  config.autoColumnWidth = false;

  renderRegions(createController(element, cols, config, new AbortController().signal), undefined);

  element.setAttribute(selectors.prerenderAttribute, '');
}

/**
 * Whether an element is in a table of the prerender that the browser has not rendered yet. An element of a skin there
 * keeps the markup of the prerender: the table renders its own elements in its place (prerenderTableBro).
 * @param element - the element of a skin
 * @group Rendering helpers
 */
export function isPrerendered(element: Element): boolean {
  return !!element.closest(`[${selectors.prerenderAttribute}]`);
}

/** Defines the element in the browser only: imported without a DOM, as in the server render, the module defines nothing. */
function safeDefine(selector: string, constructor: CustomElementConstructor) {
  if (typeof customElements !== 'undefined' && !customElements.get(selector)) {
    customElements.define(selector, constructor);
  }
}

/** A random name in base 36; getRandomValues works outside a secure context too, unlike randomUUID, as on a page of plain HTTP. */
function randomName(): string {
  const [high, low] = crypto.getRandomValues(new Uint32Array(2));

  return `${high.toString(36)}${low.toString(36)}`;
}
