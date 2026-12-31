import '../../../packages/skins/solid-suid/dist/table-bro.solid-suid.min.css';

import {createTheme} from '@suid/material/styles';

import {setSuidTheme, withRowContextMenu, withRowSelection} from '../../../packages/skins/solid-suid/js/index';

export function prepare(dark: boolean): void {
  setSuidTheme(createTheme({palette: {mode: dark ? 'dark' : 'light'}}));
  withRowSelection();
  withRowContextMenu();
}
