import '../../../samples/svelte-m3/svelte/src/theme.css';
import '../../../packages/skins/svelte-m3/dist/table-bro.svelte-m3.min.css';

import {withRowContextMenu, withRowSelection} from '../../../packages/skins/svelte-m3/js/index';

export function prepare(dark: boolean): void {
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  withRowSelection();
  withRowContextMenu();
}
