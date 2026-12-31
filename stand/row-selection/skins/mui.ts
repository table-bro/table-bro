import '../../../packages/skins/react-mui/dist/table-bro.react-mui.min.css';

import CssBaseline          from '@mui/material/CssBaseline';
import {ThemeProvider}      from '@mui/material/styles';
import {createElement as h} from 'react';
import {createRoot}         from 'react-dom/client';

import {setMuiTheme, withRowContextMenu, withRowSelection} from '../../../packages/skins/react-mui/js/index';
import {theme}                                             from '../../../samples/react-mui/react/src/theme';

/** The theme of the application writes its CSS variables. */
export async function prepare(dark: boolean): Promise<void> {
  document.documentElement.setAttribute('data-mui-color-scheme', dark ? 'dark' : 'light');
  localStorage.setItem('mui-mode', dark ? 'dark' : 'light');
  setMuiTheme(theme);
  withRowSelection();
  withRowContextMenu();
  createRoot(document.body.appendChild(document.createElement('div'))).render(h(ThemeProvider, {theme, children: h(CssBaseline)}));
  await new Promise(resolve => setTimeout(resolve, 100));
}
