import {type BroConfiguredElement, BroHTML, BroHTMLElement, type BroMenuOption, type BroResolvedConfig, type BroRowContextMenuElement, type BroView} from '@table-bro/core';

import {openRowContextMenuPopover} from '../row-context-menu-popover';

const {escape} = BroHTML;

/** The mark of a checked item, the icon check-lg of Bootstrap. */
const checkHTML = `
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
    <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z"/>
  </svg>`;

/**
 * The context menu of a row in a vanilla skin, the element bro-row-context-menu of withRowContextMenu(): a menu with the
 * classes of the skin in a popover, at a point of the window or at the button More.
 */
export class BroRowContextMenuComponent extends BroHTMLElement implements BroView, BroConfiguredElement, BroRowContextMenuElement {
  template(): string {
    const {css} = this.config.components.rowContextMenu!;

    // The titles of the config are text in the markup; an icon is the markup of the application
    return `<div class="bro-row-context-menu-popover" popover="auto">
      <div class="${escape(css!.menu.className)} bro-row-context-menu-panel" role="menu" aria-label="${escape(this.label)}">
        ${this.options.map((option, i) => this.templateOption(option, i)).join('')}
      </div>
    </div>`;
  }

  config!: BroResolvedConfig;

  options: BroMenuOption[] = [];
  anchor: BroRowContextMenuElement['anchor'] = {x: 0, y: 0, width: 0, height: 0};
  label: string = '';

  /** The value of the chosen item. */
  private value: string | null = null;

  events(): void {
    const popover = <HTMLElement>this.firstElementChild;

    popover.addEventListener('click', ({target}) => {
      const item = (<Element>target).closest('[data-bro-option]');

      if (item) {
        this.value = this.options[Number(item.getAttribute('data-bro-option'))].value ?? null;
        popover.hidePopover();
      }
    });
  }

  render(): void {
    this.innerHTML = this.template();
    this.events();

    const popover = <HTMLElement>this.firstElementChild;

    openRowContextMenuPopover(popover, <HTMLElement>popover.firstElementChild, this.anchor,
      () => this.dispatchEvent(new CustomEvent<string | null>('bro-menu', {detail: this.value})));
  }

  connectedCallback(): void {
    if (!this.firstChild) {
      this.render();
    }
  }

  private templateOption(option: BroMenuOption, i: number): string {
    const {css} = this.config.components.rowContextMenu!;

    if (option.divider) {
      return `<hr class="${escape(css!.divider.className)}">`;
    }

    if (option.header !== undefined) {
      return `<div class="${escape(css!.header.className)}" role="presentation">${escape(option.header)}</div>`;
    }

    const {type} = option;
    const role = type ? ` role="menuitem${type}" aria-checked="${!!option.checked}"` : ' role="menuitem"';
    const icon = (html: string, className = '') => `<span class="bro-row-context-menu-icon${className}" aria-hidden="true">${html}</span>`;

    return `
      <button type="button" class="${escape(css!.item.className)} bro-row-context-menu-item"${role} tabindex="-1"
              data-bro-option="${i}"${option.disabled ? ' disabled' : ''}>
        ${type ? icon(checkHTML, option.checked ? '' : ' bro-row-context-menu-unchecked') : ''}
        ${option.iconHTML ? icon(option.iconHTML) : ''}
        <span class="bro-row-context-menu-title">${escape(option.title ?? '')}</span>
        ${option.trailingText ? `<span class="bro-row-context-menu-trailing">${escape(option.trailingText)}</span>` : ''}
        ${option.trailingIconHTML ? `<span class="bro-row-context-menu-trailing" aria-hidden="true">${option.trailingIconHTML}</span>` : ''}
      </button>`;
  }
}
