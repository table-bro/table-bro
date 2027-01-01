import {toolbarButtonsFiles} from '../../examples/toolbar-buttons.js';
import type {BroDocPage}     from '../../pages.js';

/** The page filtering/toolbar-with-search of Docs. */
export const toolbarWithSearchPage: BroDocPage = {
  path: 'filtering/toolbar-with-search',
  name: 'Toolbar with Search',
  text: `<!-- table-toolbar-with-search -->
The toolbar starts with the search in every skin. Next to it go your buttons and one menu from \`components.toolbarMain.buttons\`: a button sends its \`eventType\` as the action of the \`bro-action\` event, an item of the menu sends its \`value\`. A table with a button and the menu **More**:

<!-- table-toolbar-with-search code -->
{{example:toolbar-buttons}}

In Angular Material the menu is an optional element of the skin, which the application adds with \`withToolbarMenu()\`. The other skins always have it.

<!-- table-toolbar-with-search-server -->
#### Toolbar with Search _with server-side data loading_

<!-- toolbar-off -->
#### Without the toolbar or the header

\`toolbar: false\` renders the table without its toolbar, with its title, its search and its buttons. \`header: false\` hides the header of the table, the row of the titles of the columns: the header keeps its place in the DOM, and the widths and the sort of the columns stay as they are.

{{toolbar-off.ts}}`,
  examples: [
    {name: 'toolbar-buttons', files: toolbarButtonsFiles}
  ],
  files: [
    {file: 'toolbar-off.ts', language: 'ts', anySkin: true, code: `import type {BroConfig} from '@table-bro/core';

const config: BroConfig = {
  skin: 'mat',
  toolbar: false, // no toolbar
  header: false // no row of the titles of the columns
};
`}
  ]
};
