import {BroDom, BroHTML, type BroMenuOption, type BroRowContextMenuElement} from '@table-bro/core';

import {Divider, Menu, MenuItem} from 'm3-svelte';
import {createRawSnippet}        from 'svelte';

import {openRowContextMenuPopover}                       from '../../shared/js/row-context-menu-popover';
import {BroM3SvelteElement, BroM3SvelteMarkup, iconHTML} from './bro-m3-svelte-element';

const {escape} = BroHTML;

/**
 * The context menu of a row, the element bro-m3-svelte-row-context-menu of withRowContextMenu(): the menu of M3 Svelte in a
 * popover, at a point of the window or at the button More.
 */
export class BroM3SvelteRowContextMenuComponent extends BroM3SvelteElement implements BroRowContextMenuElement {
  options: BroMenuOption[] = [];
  anchor: BroRowContextMenuElement['anchor'] = {x: 0, y: 0, width: 0, height: 0};
  label: string = '';

  /** The value of the chosen item. */
  private value: string | null = null;

  protected render(container: HTMLElement): void {
    const dom = new BroDom(this.ownerDocument);
    const popover = dom.createElement('div');

    popover.className = 'bro-row-context-menu-popover';
    popover.setAttribute('popover', 'auto');
    container.append(popover);

    // The menu holds a node of its own, which takes its items after it renders
    this.mountPart(Menu, popover, {children: createRawSnippet(() => ({render: () => '<div class="bro-m3-svelte-row-context-menu-items"></div>'}))});

    const menu = <HTMLElement>popover.firstElementChild;
    const items = <HTMLElement>menu.querySelector('.bro-m3-svelte-row-context-menu-items');

    menu.classList.add('bro-row-context-menu-panel');
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', this.label);

    this.options.forEach(option => {
      if (option.divider) {
        this.mountPart(Divider, items, {});
      } else if (option.header !== undefined) {
        const header = dom.createElement('div');

        header.className = 'bro-m3-svelte-row-context-menu-header';
        header.setAttribute('role', 'presentation');
        header.textContent = option.header;
        items.append(header);
      } else {
        this.item(items, popover, option);
      }
    });

    openRowContextMenuPopover(popover, menu, this.anchor, () => this.emit<string | null>('bro-menu', this.value));
  }

  protected refresh(): void {
    // The table renders a new element for a new menu
  }

  /**
   * Mounts an item at the end of the menu.
   * @param items - the node of the items
   * @param popover - the popover that the item closes
   * @param option - the item of the config
   */
  private item(items: HTMLElement, popover: HTMLElement, option: BroMenuOption): void {
    const {type} = option;
    const check = type ? `<span class="bro-row-context-menu-icon${option.checked ? '' : ' bro-row-context-menu-unchecked'}">${iconHTML('check')}</span>` : '';
    const trailing = (html: string) => `<span class="bro-row-context-menu-trailing">${html}</span>`;

    this.mountPart(MenuItem, items, {
      disabled: !!option.disabled,
      onclick: () => {
        this.value = option.value ?? null;
        popover.hidePopover();
      },
      children: new BroM3SvelteMarkup().of(`<span class="bro-m3-svelte-menu-item-label">${check}${option.iconHTML ? iconHTML(option.iconHTML) : ''}`
        + `<span class="bro-row-context-menu-title">${escape(option.title ?? '')}</span>`
        + `${option.trailingText ? trailing(escape(option.trailingText)) : ''}${option.trailingIconHTML ? trailing(iconHTML(option.trailingIconHTML)) : ''}</span>`)
    });

    // M3 Svelte gives its item no role
    const item = <HTMLElement>items.lastElementChild;

    item.setAttribute('role', type ? `menuitem${type}` : 'menuitem');
    item.setAttribute('tabindex', '-1');

    if (type) {
      item.setAttribute('aria-checked', `${!!option.checked}`);
    }
  }
}
