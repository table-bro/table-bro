// The element of the drawer in the JSX of React
import type {DetailedHTMLProps, HTMLAttributes} from 'react';

import type {BroFilterDrawerHTMLElement} from '@table-bro/core';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'table-bro-filter-drawer-container': DetailedHTMLProps<HTMLAttributes<BroFilterDrawerHTMLElement>, BroFilterDrawerHTMLElement> & {skin: string};
    }
  }
}
