import {filterDrawerFiles} from '../../examples/filter-drawer.js';
import type {BroDocPage}   from '../../pages.js';

/** The page filtering/filter-drawer of Docs. */
export const filterDrawerPage: BroDocPage = {
  path: 'filtering/filter-drawer',
  name: 'Filter Drawer',
  text: `<!-- table-filter-drawer -->
A drawer with your filters slides out next to the table. The filters live outside of the table. With Angular Material, \`‹table-bro-filter-drawer-container-ng›\` renders the table with the inputs of \`‹table-bro-ng›\` and your filters, its content, in a \`mat-drawer\`; the **Filters** button, which you add to the toolbar, opens it. With the other skins, put the table and your filters with \`slot="filters"\` into \`‹table-bro-filter-drawer-container›\`, an element of the core with the name of the skin in its attribute \`skin\`. The **Filters** button opens it too. \`defineTableBroFilterDrawerContainer()\` of \`@table-bro/core\` defines the element, once in the application.

Any button of your page opens the drawer with its \`toggle()\`.

<!-- table-filter-drawer code -->
{{example:filter-drawer}}

<!-- table-filter-drawer-server -->
#### Filter Drawer _with server-side data loading_

In the server mode the table adds the filters of the drawer to its query: the \`bro-filters-server-loaded\` event carries a \`BroQuery\` with them in \`filter\`, together with the search, and with the sort.`,
  examples: [
    {name: 'filter-drawer', files: filterDrawerFiles}
  ],
  files: []
};
