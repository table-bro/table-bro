import {multiRowSelectionServerFiles} from '../../examples/multi-row-selection-server.js';
import {multiRowSelectionFiles}       from '../../examples/multi-row-selection.js';
import type {BroDocPage}              from '../../pages.js';

/** The page selection/multi-row-selection of Docs. */
export const multiRowSelectionPage: BroDocPage = {
  path: 'selection/multi-row-selection',
  name: 'Multi-row selection',
  text: `<!-- table-row-selection -->
\`rowSelection: true\` adds a column of checkboxes (since 1.4.0). While rows are selected, the toolbar shows their number and your buttons for them. A button sends its \`eventType\` with the selected rows in \`data.rows\`.

The selection is tree-shakeable: in an ESM build its code is not part of your bundle by default. Call \`withRowSelection()\` of the skin once at the start of the application to turn it on. It adds about 4 KB in Angular Material, 2 KB in React MUI and 1 KB in the other skins, compressed with Brotli. The UMD builds, for a page without a bundler, always contain it.

<!-- table-row-selection code -->
{{example:multi-row-selection}}

<!-- table-row-selection-server -->
#### Multi-row selection _with server-side data loading_

The server mode has the same inputs and outputs, and needs a stable \`id\` of each row. The selection stays while the user goes to another page, sorts or searches, and through a loading and a failure. **Select all** selects the loaded rows: the table does not know the other ones.

The toolbar of the selection takes your own buttons and menus for any action, as Archive, Export or Assign: add them to \`conf.components.toolbarSelection.buttons\`. A click sends your \`eventType\` with the selected rows, and your code does the rest.

<!-- table-row-selection-server code -->
{{example:multi-row-selection-server}}

<!-- api -->
#### Input: what the application gives

| Input | Type | What it does |
| --- | --- | --- |
| \`withRowSelection()\` | a function of the skin | Turns the selection on for the tables of the skin. In Angular Material it is an argument of \`provideTableBroMatSkin()\` |
| \`conf.rowSelection\` | \`boolean\` | The column of checkboxes in this table, \`false\` by default |
| \`conf.components.toolbarSelection.buttons\` | A list of \`BroButton\` and \`BroDropdown\`, or \`(rows: Order[]) => …\` | The buttons for the selected rows. A function gives other buttons for other rows, as Edit for one row alone |
| \`conf.texts.checkbox\`, \`conf.texts.toolbarSelection\` | \`BroCheckboxTexts\`, \`BroToolbarSelectionTexts\` | The names of the checkboxes for screen readers, the number of the selected rows and Select all |
| \`rows[].id\` | \`string\` or \`number\` | The key of a row. The server mode needs it, the local mode knows a row without it by its object |
| \`rows\` | \`Order[]\` | The rows after your change: a deleted row leaves the selection by itself |
| \`selectRows(rows)\` | \`(rows: Order[]) => void\` | Selects these rows in place of the selection, \`[]\` clears it |
| \`showToast(toast)\` | \`(toast: BroToast) => void\` | Shows the result of an action over the paginator, with one button, as Undo. \`null\` hides it |

#### Output: what the table sends

The selection sends the event \`bro-action\`, as a button in a cell does, with the selected rows in \`data\`. In \`‹table-bro-ng›\` it is the output \`(action)\`, in \`‹table-bro›\` the \`event.detail\`.

Here the orders 1 and 3 are selected, and the user clicked your button Delete:

{{multi-row-selection_event.json}}

| \`action\` | When | \`data.rows\` |
| --- | --- | --- |
| \`bro-selection-change\` | Each change of the selection: by the user, by \`selectRows()\`, by rows that left the table | All the selected rows, those of other pages too, and \`[]\` once it is empty |
| \`eventType\` of your button, as \`orders-delete\` | A click on a button for the selected rows | The selected rows. The selection stays after the click: remove the rows or call \`selectRows([])\` |
| \`eventType\` of the toast, as \`orders-restore\` | A click on the button of the toast | No \`data\` |

These actions have no \`row\` and \`col\` in \`data\`: they are for the selected rows, not for a cell.

In the server mode the output \`(query)\`, the action \`bro-filters-server-loaded\` of the element, asks for the rows of a page, a sort or a search, as without the selection. The query does not name the selected rows.`,
  examples: [
    {name: 'multi-row-selection', files: multiRowSelectionFiles},
    {name: 'multi-row-selection-server', files: multiRowSelectionServerFiles}
  ],
  files: [
    {file: 'multi-row-selection_event.json', language: 'json', code: `{
  "action": "orders-delete",
  "data": {
    "rows": [
      {"id": 1, "description": "Ergonomic Steel Chair", "price": 80},
      {"id": 3, "description": "Sleek Granite Lamp", "price": 13}
    ]
  }
}
`}
  ]
};
