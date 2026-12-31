import '../../../packages/skins/native/dist/table-bro.native.min.css';

import {withRowContextMenu, withRowSelection} from '../../../packages/skins/native/js/index';

export function prepare(): void {
  withRowSelection();
  withRowContextMenu();
}
