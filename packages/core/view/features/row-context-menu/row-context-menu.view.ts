import {actionEvent, menuEvent}                                                     from '../../../shared/events';
import {selectors as sharedSelectors}                                               from '../../../shared/shared-selectors';
import {selectors}                                                                  from '../../../table-bro-selectors';
import type {BroContext}                                                            from '../../../types/context';
import type {BroCol, BroConfiguredElement, BroMenuOption, BroRowContextMenuElement} from '../../../types/table-bro';

/** The place of the menu in the window: a point of a right click, or the box of a button. */
export type BroMenuAnchor = BroRowContextMenuElement['anchor'];

/** The element of a row that asks for the menu, with the key of its column. */
export interface BroMenuTarget {
  /** The element under the pointer, or the button More. */
  element: Element;
  /** The key of its column; null outside of the cells. */
  columnKey: string | null;
}

/** The elements whose own menu of the browser helps more: links with their tabs, fields with their paste. */
const browserMenuSelector = 'a[href], input:not([type="checkbox"], [type="radio"], [type="button"]), textarea, select, [contenteditable]:not([contenteditable="false"])';

/** The control of the skin in a button element. */
const controlSelector = 'button, [role="button"], a';

/**
 * The button More of a row, which opens the menu of the row.
 * @param ctx - the context of the table
 * @param button - the button element of the skin, not in the DOM yet
 * @param col - the column of the buttons
 * @param label - the name of the button for screen readers
 */
export function renderRowContextMenuButton(ctx: BroContext, button: HTMLElement & BroConfiguredElement, col: BroCol, label: string): HTMLElement {
  button.config = ctx.config;
  button.classList.add('bro-cell_component', sharedSelectors.rowContextMenuButton);
  button.setAttribute('label', label);
  ctx.config.components.rowContextMenu?.beforeRender?.(button);

  // The click of a vanilla button sends an action without a name, which is nothing to the application
  button.addEventListener(actionEvent, event => event.stopPropagation());

  // The control of the skin comes once the button is in the DOM
  if (!ctx.config.prerender) {
    queueMicrotask(() => button.querySelector(controlSelector)?.setAttribute('aria-haspopup', 'menu'));
  }

  return button;
}

/**
 * The context menu of the rows: it listens to the right clicks and to the buttons More, and shows the menu element of
 * the skin.
 */
export class BroRowContextMenuView {
  /** The menu element: a closed one stays for the animation of its library, until the next one. */
  private el: HTMLElement | null = null;
  /** The control that had the focus when the menu opened, or the button More. */
  private opener: HTMLElement | null = null;
  /** The element closed the menu itself, with the animation of its library. */
  private leaving: boolean = false;
  /** The listeners of the shown menu. */
  private shown: AbortController | null = null;
  /** The text that was selected before the pointer went down, and whether the pointer is on it. */
  private selected: {any: boolean; hit: boolean} = {any: false, hit: false};

  /**
   * @param ctx - the context of the table
   * @param open - asks the controller for the menu of an element of a row; gives whether it opened
   * @param close - tells the controller the value of the chosen item, or null when the menu closed without one
   */
  constructor(protected readonly ctx: BroContext,
              private readonly open: (target: BroMenuTarget, anchor: BroMenuAnchor) => boolean,
              private readonly close: (value: string | null) => void) {
    const {host, signal} = ctx;

    // WebKit selects the word under the pointer before contextmenu, so the selection is read here
    host.addEventListener('pointerdown', event => this.readSelection(event), {capture: true, signal});
    host.addEventListener('contextmenu', event => this.onContextMenu(event, <Element>event.target), {signal});
    host.addEventListener('click', event => this.onClick(<Element>event.target), {signal});
    signal.addEventListener('abort', () => {
      this.shown?.abort();
      this.el?.remove();
    }, {once: true});
  }

  /**
   * Shows the menu element of the skin.
   * @param options - the items of the application
   * @param label - the name of the menu for screen readers
   * @param anchor - the place of the menu
   */
  show(options: BroMenuOption[], label: string, anchor: BroMenuAnchor): void {
    const {config, dom, host} = this.ctx;
    const el = dom.createElement<HTMLElement & BroRowContextMenuElement & BroConfiguredElement>(this.selector);
    const shown = new AbortController();
    const {signal} = shown;

    this.shown?.abort();
    this.el?.remove();

    Object.assign(el, {config, options, label, anchor});
    el.addEventListener(menuEvent, event => {
      this.leaving = true;
      this.close((<CustomEvent<string | null>>event).detail);
    }, {signal});

    this.el = el;
    this.leaving = false;
    this.shown = shown;
    this.renderExpanded(true);

    // The backdrop of a library takes a right click next to the menu: it closes the menu, and a row under it opens its own
    document.addEventListener('contextmenu', event => this.onNextContextMenu(event), {capture: true, signal});
    // The menu keeps no place at a row that moves away
    window.addEventListener('scroll', event => {
      const scrolled = <Node>event.target;

      if (scrolled.contains(host) || host.contains(scrolled)) {
        this.close(null);
      }
    }, {capture: true, passive: true, signal});
    window.addEventListener('resize', () => this.close(null), {signal});

    host.append(el);
  }

  /**
   * Hides the menu and gives the focus back.
   * @returns whether the element that had the focus is gone
   */
  hide(): boolean {
    const {opener} = this;
    const {activeElement} = document;
    // A page that moved the focus itself keeps it
    const focused = !activeElement || activeElement === document.body || !!activeElement.closest('[role="menu"]');

    this.shown?.abort();
    this.shown = null;
    this.renderExpanded(false);
    this.opener = null;

    if (focused && opener?.isConnected) {
      opener.focus({preventScroll: true});
    }

    if (!this.leaving) {
      this.el?.remove();
      this.el = null;
    }

    return focused && !!opener && !opener.isConnected;
  }

  /** Whether the focus is on a button More. */
  buttonFocused(): boolean {
    const {activeElement} = document;

    return !!activeElement?.closest(`.${sharedSelectors.rowContextMenuButton}`) && this.ctx.host.contains(activeElement);
  }

  /** Whether the element with the focus left the DOM: the browser gives the focus to the body then. */
  focusLost(): boolean {
    return !document.activeElement || document.activeElement === document.body;
  }

  private get selector(): string {
    return this.ctx.config.components.rowContextMenu!.selector;
  }

  /** The button of the row tells screen readers that its menu is open. */
  private renderExpanded(open: boolean): void {
    if (this.opener?.closest(`.${sharedSelectors.rowContextMenuButton}`)) {
      if (open) {
        this.opener.setAttribute('aria-expanded', 'true');
      } else {
        this.opener.removeAttribute('aria-expanded');
      }
    }
  }

  /** The text selected before the pointer went down: a right click on it is for the menu of the browser, with its Copy. */
  private readSelection({clientX, clientY}: PointerEvent): void {
    const selection = getSelection();
    const any = !!selection && !selection.isCollapsed && !!selection.rangeCount;

    this.selected = {
      any,
      hit: any && Array.from(selection.getRangeAt(0).getClientRects()).some(({left, right, top, bottom}) => clientX >= left && clientX <= right && clientY >= top && clientY <= bottom)
    };
  }

  private onClick(target: Element): void {
    const button = target.closest(`.${sharedSelectors.rowContextMenuButton}`);
    const control = button?.querySelector<HTMLElement>(controlSelector);

    if (control && this.isOwn(target) && this.defined()) {
      // Safari gives no focus to a clicked button
      this.opener = control;
      this.open(this.target(control), control.getBoundingClientRect());
    }
  }

  /**
   * A right click on a row, a long press on Android, or the key of the menu.
   * @param event - the event of the browser, whose menu gives way to the one of the row
   * @param target - the element under the pointer
   */
  private onContextMenu(event: MouseEvent, target: Element): void {
    const {any, hit} = this.selected;

    this.selected = {any: false, hit: false};

    if (event.defaultPrevented || (hit && event.button !== -1) || !this.isOwn(target) || target.closest(browserMenuSelector) || !this.defined()) {
      return;
    }

    const {clientX: x, clientY: y} = event;
    const active = <HTMLElement | null>document.activeElement;

    this.opener = (active && active !== document.body) ? active : null;

    // A key of a browser that gives no point opens the menu at the element with the focus
    if (this.open(this.target(target), (x || y) ? {x, y, width: 0, height: 0} : target.getBoundingClientRect())) {
      event.preventDefault();

      // The word that WebKit selected at this click
      if (!any) {
        getSelection()?.removeAllRanges();
      }
    } else {
      this.opener = null;
    }
  }

  /** A right click while the menu shows. */
  private onNextContextMenu(event: MouseEvent): void {
    const element = <Element>event.target;
    const {el} = this;
    // The menu element is in the table: the backdrop of a skin that renders it there is no part of the table
    const isPart = (node: Element) => this.ctx.host.contains(node) && !el?.contains(node);

    if (element.closest?.('[role="menu"]')) {
      event.preventDefault();

      return;
    }

    this.close(null);

    const target = document.elementsFromPoint(event.clientX, event.clientY).find(isPart);

    // A right click on the page itself reaches its element, one on the backdrop only this listener
    if (target && !isPart(element)) {
      this.onContextMenu(event, target);
      event.stopPropagation();
    }
  }

  /** The element is of this table, not of a table in the details of its rows. */
  private isOwn(target: Element): boolean {
    return target.closest('table-bro') === this.ctx.host;
  }

  private target(element: Element): BroMenuTarget {
    return {element, columnKey: element.closest(`[${selectors.columnKeyAttribute}]`)?.getAttribute(selectors.columnKeyAttribute) ?? null};
  }

  /** The page has the menu element; without it the browser shows its menu. */
  private defined(): boolean {
    return !!customElements.get(this.selector);
  }
}
