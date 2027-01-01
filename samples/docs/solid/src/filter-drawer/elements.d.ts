// The element of the drawer in the JSX of Solid
import type {JSX} from 'solid-js';

import type {BroFilterDrawerHTMLElement} from '@table-bro/core';

declare module 'solid-js' {
  namespace JSX {
    interface IntrinsicElements {
      'table-bro-filter-drawer-container': JSX.HTMLAttributes<BroFilterDrawerHTMLElement> & {skin: string};
    }
  }
}
