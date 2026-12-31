import 'bootstrap/dist/css/bootstrap.min.css';
import '../../../packages/skins/bootstrap/dist/table-bro.bootstrap.min.css';

import {Dropdown, Tooltip} from 'bootstrap';

import {useBootstrap, withRowContextMenu, withRowSelection} from '../../../packages/skins/bootstrap/js/index';

export function prepare(dark: boolean): void {
  useBootstrap({Dropdown, Tooltip});
  document.body.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
  withRowSelection();
  withRowContextMenu();
}
