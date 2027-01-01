import {rowContextMenuFiles} from '../../examples/row-context-menu.js';
import type {BroDocPage}     from '../../pages.js';

/** The page selection/row-context-menu of Docs. */
export const rowContextMenuPage: BroDocPage = {
  path: 'selection/row-context-menu',
  name: 'Row context menu',
  text: `<!-- table-row-context-menu -->
\`rowContextMenu\` gives each row a menu of your actions (since 1.4.0). It opens by a right click on a row and by the button More (three dots) in the last column. An item sends its \`value\` with the rows in \`data.rows\`.

With \`rowSelection\` the menu works with the selection: on a selected row it is for all the selected rows, on another one for that row alone, which a right click selects.

The menu is tree-shakeable: in an ESM build its code is not part of your bundle by default. Call \`withRowContextMenu()\` of the skin once at the start of the application to turn it on. It adds about 6.5 KB in Angular Material and 2 KB in the other skins, compressed with Brotli. The UMD builds, for a page without a bundler, always contain it.

<!-- table-row-context-menu code -->
{{example:row-context-menu}}

<!-- table-row-context-menu-server -->
#### Row context menu _with server-side data loading_

The menu has the same inputs and outputs in the server mode, and loads nothing itself: the application changes the rows on the server and asks for the first page again. The code of the loading and of the deletion is on the page [Multi-row selection](https://table-bro.com/docs/selection/multi-row-selection).

<!-- table-row-context-menu-server code -->
{{row-context-menu_server.ts}}

<!-- api -->
#### Input: what the application gives

| Input | Type | What it does |
| --- | --- | --- |
| \`withRowContextMenu()\` | a function of the skin | Turns the menu on for the tables of the skin. In Angular Material it is an argument of \`provideTableBroMatSkin()\` |
| \`conf.rowContextMenu.options\` | A list of \`BroMenuOption\`, or \`(target: BroRowContextMenuTarget<Order>) => BroMenuOption[]\` | The items of the menu. The table calls the function when the menu opens, with \`{row, col, rows}\`. Without items the browser shows its own menu |
| \`conf.rowContextMenu.moreButton\` | \`boolean\` | The button More in each row, \`true\` by default. It is the way to the menu for the keyboard and on an iPhone and an iPad. On Android a long press opens the menu too |
| \`conf.rowContextMenu.selectOnRightClick\` | \`boolean\` | With \`rowSelection\` a right click on a row out of the selection selects this row in place of it, \`true\` by default. With \`false\` the selection stays |
| \`conf.texts.rowContextMenu.label\` | \`(row: Order) => string\` | The name of the menu and of the button More for screen readers |

#### Input: an item of the menu

| Field of \`BroMenuOption\` | What it does |
| --- | --- |
| \`value\`, \`title\` | The action that the item sends, and its text |
| \`iconHTML\`, \`trailingIconHTML\` | The icons at the left and at the right: the name of an icon in the skins of Material, markup in Bootstrap and HTML |
| \`trailingText\` | A hint at the right, as a shortcut. The table does not listen to its keys |
| \`disabled\` | A gray item that cannot be chosen |
| \`type\`, \`checked\` | \`checkbox\` or \`radio\`, and its check mark. The application changes its data, and the next menu shows the new mark |
| \`divider\`, \`header\` | A line between the groups of items, and the title of a group |

#### Output: what the table sends

A chosen item sends the event \`bro-action\`, as a button in a cell does. \`action\` is the \`value\` of the item, and \`data\` holds everything about the click. In \`‹table-bro-ng›\` it is the output \`(action)\`, in \`‹table-bro›\` the \`event.detail\`.

Here the orders 1 and 3 are selected, and the user chose Delete in the menu of the order 3:

{{row-context-menu_event.json}}

| Field of \`data\` | What it holds |
| --- | --- |
| \`row\` | The row whose menu the user opened |
| \`col\` | The column of the click |
| \`rows\` | The rows for the action: all the selected rows when \`row\` is one of them, else \`row\` alone |

\`row\` and \`col\` are the same as in the \`data\` of a cell. \`rows\` are the objects of your input \`rows\`: use them in Delete, and \`row\` in an action for one row, as Copy.

| Selected orders | Menu of | \`data.rows\` |
| --- | --- | --- |
| None, or a table without \`rowSelection\` | Order 2 | \`[order2]\` |
| 1 and 3 | Order 3, a selected one | \`[order1, order3]\` |
| 1 and 3 | Order 2, not a selected one | \`[order2]\` |

With \`rowSelection\` a right click that selects its row also sends \`bro-selection-change\`, with the selected rows in \`data.rows\`.

A menu closed without a choice sends nothing.`,
  examples: [
    {name: 'row-context-menu', files: rowContextMenuFiles}
  ],
  files: [
    {file: 'row-context-menu_event.json', language: 'json', code: `{
  "action": "orders-delete",
  "data": {
    "row": {"id": 3, "description": "Sleek Granite Lamp", "price": 13},
    "col": {"title": "Description", "name": "description"},
    "rows": [
      {"id": 1, "description": "Ergonomic Steel Chair", "price": 80},
      {"id": 3, "description": "Sleek Granite Lamp", "price": 13}
    ]
  }
}
`},
    {file: 'row-context-menu_server.ts', language: 'ts', code: `import type {BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number; // the server mode with rowSelection needs it
  description: string;
  price: number;
}

const conf: BroConfig<Order> = {
  skin: 'mat',
  server: true,
  rowSelection: true,
  rowContextMenu: {
    options: ({rows}) => [
      {value: 'orders-delete', title: rows.length > 1 ? \`Delete \${rows.length}\` : 'Delete', iconHTML: 'delete'}
    ]
  }
};
`}
  ]
};
