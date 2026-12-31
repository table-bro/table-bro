import type {BroMenuOption, BroRowContextMenuElement} from '@table-bro/core';

import Divider                              from '@mui/material/Divider';
import Icon                                 from '@mui/material/Icon';
import ListItemIcon                         from '@mui/material/ListItemIcon';
import ListItemText                         from '@mui/material/ListItemText';
import ListSubheader                        from '@mui/material/ListSubheader';
import Menu                                 from '@mui/material/Menu';
import MenuItem                             from '@mui/material/MenuItem';
import Typography                           from '@mui/material/Typography';
import {createElement as h, type ReactNode} from 'react';

import {BroMuiElement}                                  from './bro-mui-element';
import {menuHeaderText, menuItemText, menuTrailingText} from './menu-text';
import {muiSkinConfig}                                  from './table-bro.react-mui.config';

/**
 * The context menu of a row, the element bro-mui-row-context-menu of withRowContextMenu(): the menu of MUI at a point of
 * the window or at the button More.
 */
export class BroMuiRowContextMenuComponent extends BroMuiElement implements BroRowContextMenuElement {
  options: BroMenuOption[] = [];
  anchor: BroRowContextMenuElement['anchor'] = {x: 0, y: 0, width: 0, height: 0};
  label: string = '';

  protected override readonly detached: boolean = true;

  private open: boolean = true;

  protected content(): ReactNode {
    const {x, y, width, height} = this.anchor;
    const horizontal = width ? 'right' : 'left';
    const {themeAttribute} = muiSkinConfig;

    return h(Menu, {
      open: this.open,
      onClose: () => this.close(null),
      anchorReference: 'anchorPosition',
      anchorPosition: {left: x + width, top: y + height},
      transformOrigin: {vertical: 'top', horizontal},
      // The page scrolls, which closes the menu, as in the other skins
      disableScrollLock: true,
      slotProps: {
        // The menu lies in the body of the page: it takes the scheme of a table with a theme of its own
        root: {[themeAttribute]: this.closest('table-bro')?.getAttribute(themeAttribute) ?? undefined},
        list: {'aria-label': this.label}
      }
    }, this.options.map((option, i) => this.item(option, i)));
  }

  /**
   * An item of the menu, the title of a group, or a divider.
   * @param option - the item of the config
   * @param key - its key in the menu
   */
  private item(option: BroMenuOption, key: number): ReactNode {
    if (option.divider) {
      return h(Divider, {key});
    }

    if (option.header !== undefined) {
      return h(ListSubheader, {key, role: 'presentation', disableSticky: true, sx: menuHeaderText}, option.header);
    }

    const {type} = option;

    return h(MenuItem, {
      key,
      disabled: !!option.disabled,
      role: type ? `menuitem${type}` : 'menuitem',
      'aria-checked': type ? !!option.checked : undefined,
      onClick: () => this.close(option.value ?? null)
    },
    type ? h(ListItemIcon, {sx: {visibility: option.checked ? undefined : 'hidden'}}, h(Icon, null, 'check')) : null,
    option.iconHTML ? h(ListItemIcon, null, h(Icon, null, option.iconHTML)) : null,
    h(ListItemText, {slotProps: {primary: menuItemText}}, option.title),
    option.trailingText ? h(Typography, menuTrailingText, option.trailingText) : null,
    option.trailingIconHTML ? h(ListItemIcon, {sx: {ml: 'auto', pl: 3}}, h(Icon, null, option.trailingIconHTML)) : null);
  }

  /**
   * Closes the menu, once: the animation of MUI goes on after the event.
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
