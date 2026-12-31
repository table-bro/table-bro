import type {BroMenuOption, BroRowContextMenuElement} from '@table-bro/core';

import {h, type VNode}                    from 'vue';
import {VDivider}                         from 'vuetify/components/VDivider';
import {VList, VListItem, VListSubheader} from 'vuetify/components/VList';
import {VMenu}                            from 'vuetify/components/VMenu';

import {BroVuetifyElement, icon, vuetifyThemeAttribute} from './bro-vuetify-element';

/**
 * The context menu of a row, the element bro-vuetify-row-context-menu of withRowContextMenu(): the menu of Vuetify at a
 * point of the window or at the button More.
 */
export class BroVuetifyRowContextMenuComponent extends BroVuetifyElement implements BroRowContextMenuElement {
  options: BroMenuOption[] = [];
  anchor: BroRowContextMenuElement['anchor'] = {x: 0, y: 0, width: 0, height: 0};
  label: string = '';

  private open: boolean = false;

  /** The menu opens after its first render: Vuetify gives the focus to a menu that opens, not to one rendered open. */
  override connectedCallback(): void {
    super.connectedCallback();
    this.open = true;
    this.update();
  }

  protected content(): VNode {
    const {x, y, width, height} = this.anchor;

    return h(VMenu, {
      modelValue: this.open,
      'onUpdate:modelValue': (open: boolean) => {
        if (!open) {
          this.close(null);
        }
      },
      // Vuetify gives the focus to the content of a context menu once it has placed it: the first item takes it from there
      contextMenu: true,
      contentProps: {
        onFocus: ({currentTarget}: FocusEvent) => (<HTMLElement>currentTarget).querySelector<HTMLElement>('[role^="menuitem"]:not([aria-disabled])')?.focus({preventScroll: true})
      },
      target: [x + width, y + height],
      location: width ? 'bottom end' : 'bottom start',
      origin: width ? 'top end' : 'top start',
      // The scrim takes the clicks next to the menu, and a scroll closes the menu, as in the other skins
      scrim: 'transparent',
      scrollStrategy: 'none',
      // The menu lies in the body of the page: it takes the theme of a table with a theme of its own
      theme: this.closest('table-bro')?.getAttribute(vuetifyThemeAttribute) ?? undefined
    }, {
      default: () => h(VList, {
        class: 'bro-vuetify-menu bro-vuetify-row-context-menu',
        role: 'menu',
        'aria-label': this.label,
        onKeydown: (event: KeyboardEvent) => {
          if (event.key === 'Tab') {
            event.preventDefault();
            this.close(null);
          }
        }
      }, () => this.options.map(option => this.item(option)))
    });
  }

  /**
   * An item of the menu, the title of a group, or a divider.
   * @param option - the item of the config
   */
  private item(option: BroMenuOption): VNode {
    if (option.divider) {
      return h(VDivider);
    }

    if (option.header !== undefined) {
      return h(VListSubheader, {role: 'presentation'}, () => option.header);
    }

    const {type} = option;

    return h(VListItem, {
      title: option.title,
      disabled: !!option.disabled,
      role: type ? `menuitem${type}` : 'menuitem',
      'aria-checked': type ? !!option.checked : undefined,
      'aria-disabled': option.disabled ? 'true' : undefined,
      onClick: () => this.close(option.value ?? null)
    }, {
      prepend: (type || option.iconHTML)
        ? () => [
            type ? icon('check', option.checked ? undefined : 'bro-vuetify-row-context-menu-unchecked') : null,
            option.iconHTML ? icon(option.iconHTML) : null
          ]
        : undefined,
      append: (option.trailingText || option.trailingIconHTML)
        ? () => [
            option.trailingText,
            option.trailingIconHTML ? icon(option.trailingIconHTML) : null
          ]
        : undefined
    });
  }

  /**
   * Closes the menu, once: the animation of Vuetify goes on after the event.
   * @param value - the value of the chosen item, or null
   */
  private close(value: string | null): void {
    if (this.open) {
      this.open = false;
      this.update();
      this.emit<string | null>('bro-menu', value);
    }
  }
}
