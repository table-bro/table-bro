import type {BroMenuOption, BroRowContextMenuElement} from '@table-bro/core';

import Divider                                  from '@suid/material/Divider';
import Icon                                     from '@suid/material/Icon';
import ListItemIcon                             from '@suid/material/ListItemIcon';
import ListItemText                             from '@suid/material/ListItemText';
import ListSubheader                            from '@suid/material/ListSubheader';
import Menu                                     from '@suid/material/Menu';
import MenuItem                                 from '@suid/material/MenuItem';
import Typography                               from '@suid/material/Typography';
import {type Component, createSignal, type JSX} from 'solid-js';

import {BroSuidElement, suid} from './bro-suid-element';
import {menuItemText}         from './menu-text';
import {showMenuLayer}        from './show-menu-layer';

/**
 * The title of a group. The menu of SUID gives its focus to the first child that is not disabled, whatever it is: the
 * property disabled takes the title and the divider out of the choice, and does not reach the DOM.
 * @param props - the properties of the title
 * @param props.disabled - out of the choice of the first item
 * @param props.title - the text of the title
 */
function BroSuidMenuHeader(props: {disabled: true; title: string}): JSX.Element {
  return suid(ListSubheader, {role: 'presentation', disableSticky: true, sx: {typography: 'subtitle2', color: 'text.secondary', lineHeight: '1.25rem', py: 1}, children: props.title});
}

/** The divider of the menu, out of the choice of the first item as the title of a group. */
const BroSuidMenuDivider: Component<{disabled: true}> = () => suid(Divider, {});

/**
 * The context menu of a row, the element bro-suid-row-context-menu of withRowContextMenu(): the menu of SUID at a point of
 * the window or at the button More.
 */
export class BroSuidRowContextMenuComponent extends BroSuidElement implements BroRowContextMenuElement {
  options: BroMenuOption[] = [];
  anchor: BroRowContextMenuElement['anchor'] = {x: 0, y: 0, width: 0, height: 0};
  label: string = '';

  private open = createSignal(true);

  protected content(): JSX.Element {
    const {x, y, width, height} = this.anchor;
    const [open] = this.open;
    const items = () => this.options.map(option => this.item(option));

    return suid(Menu, {
      ref: showMenuLayer,
      get open() {
        return open();
      },
      onClose: () => this.close(null),
      anchorReference: 'anchorPosition',
      anchorPosition: {left: x + width, top: y + height},
      transformOrigin: {vertical: 'top', horizontal: width ? 'right' : 'left'},
      // The page scrolls, which closes the menu, as in the other skins
      disableScrollLock: true,
      'MenuListProps': {'aria-label': this.label},
      // A getter: the menu reads the properties of its items to find the first one
      get children() {
        return items();
      }
    });
  }

  /**
   * An item of the menu, the title of a group, or a divider.
   * @param option - the item of the config
   */
  private item(option: BroMenuOption): JSX.Element {
    if (option.divider) {
      return suid(BroSuidMenuDivider, {disabled: true});
    }

    if (option.header !== undefined) {
      return suid(BroSuidMenuHeader, {disabled: true, title: option.header});
    }

    const {type} = option;

    return suid(MenuItem, {
      disabled: !!option.disabled,
      role: type ? `menuitem${type}` : 'menuitem',
      'aria-checked': type ? !!option.checked : undefined,
      onClick: () => this.close(option.value ?? null),
      // A getter too: the menu that reads the properties of the item creates no content of it
      get children() {
        return [
          type ? suid(ListItemIcon, {sx: {visibility: option.checked ? 'visible' : 'hidden'}, children: suid(Icon, {children: 'check'})}) : null,
          option.iconHTML ? suid(ListItemIcon, {children: suid(Icon, {children: option.iconHTML})}) : null,
          suid(ListItemText, {primaryTypographyProps: menuItemText, children: option.title}),
          option.trailingText ? suid(Typography, {variant: 'body2', sx: {color: 'text.secondary', ml: 'auto', pl: 3}, children: option.trailingText}) : null,
          option.trailingIconHTML ? suid(ListItemIcon, {sx: {ml: 'auto', pl: 3}, children: suid(Icon, {children: option.trailingIconHTML})}) : null
        ];
      }
    });
  }

  /**
   * Closes the menu, once: the animation of SUID goes on after the event.
   * @param value - the value of the chosen item, or null
   */
  private close(value: string | null): void {
    const [open, setOpen] = this.open;

    if (open()) {
      setOpen(false);
      this.emit<string | null>('bro-menu', value);
    }
  }
}
