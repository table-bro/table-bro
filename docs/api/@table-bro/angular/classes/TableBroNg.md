# Class: TableBroNg\<MODEL\>

The Angular wrapper of \<table-bro\>: it translates the inputs into the methods of the element and the bro-action event
into the outputs. The table stays one: the wrapper renders nothing of its own and keeps no pagination, sort or filters.
The table works outside the Angular zone, so its animation frames start no change detection; the outputs emit inside it.
The server render of Angular renders the table in its loading state (prerenderTableBroNg), and the browser renders the
table in that element: the page shows the table before the application starts.

## Type Parameters

### MODEL

`MODEL` *extends* `object`

## Implements

- [`BroServerFacade`](../interfaces/BroServerFacade.md)\<`MODEL`\>

## Constructors

### Constructor

> **new TableBroNg**\<`MODEL`\>(): `TableBroNg`\<`MODEL`\>

#### Returns

`TableBroNg`\<`MODEL`\>

## Methods

### addRow()

> **addRow**(`row`, `options?`): `void`

Adds the row that the application has saved in its place, and closes the draft.

#### Parameters

##### row

`MODEL`

the saved row

##### options?

`BroAddRowOptions`

its position in the server mode, and what the table does for a row of another user

#### Returns

`void`

#### Since

1.4.0

***

### openRowDraft()

> **openRowDraft**(): `void`

Opens the draft of a new row, as the button of the toolbar with the event rowAddOpenEvent does.

#### Returns

`void`

#### Since

1.4.0

***

### rejectEdit()

> **rejectEdit**(`edit`, `errors?`, `message?`): `void`

Takes back an edit that the server refused: the cell shows its previous value and the error, and an editor that the user
has opened meanwhile stays.

#### Parameters

##### edit

`BroRowEditData`\<`MODEL`\>

the data of the event bro-row-edit

##### errors?

`Record`\<`string`, `string`\>

the messages by the names of the fields, none for an error that belongs to no field

##### message?

`string`

the message next to the paginator, the errors of the fields by default

#### Returns

`void`

#### Since

1.4.0

***

### rejectRow()

> **rejectRow**(`errors?`, `message?`): `void`

Keeps the draft open and shows why the application has not saved it.

#### Parameters

##### errors?

`Record`\<`string`, `string`\>

the messages by the names of the fields, none for an error that belongs to no field

##### message?

`string`

the message next to the paginator, the errors of the fields by default

#### Returns

`void`

#### Since

1.4.0

***

### removeRow()

> **removeRow**(`row`, `options?`): `void`

Takes a row out of the table, as after the server deleted it.

#### Parameters

##### row

`MODEL`

the row that the table shows

##### options?

`BroRemoveRowOptions`

undo: false for a row that another user has deleted

#### Returns

`void`

#### Since

1.4.0

***

### removeRows()

> **removeRows**(`rows`, `options?`): `void`

Takes several rows out of the table together, as the selected ones, with one message and its undo.

#### Parameters

##### rows

`MODEL`[]

the rows that the table shows

##### options?

`BroRemoveRowOptions`

undo: false for rows that another user has deleted

#### Returns

`void`

#### Since

1.5.0

***

### selectRows()

> **selectRows**(`rows`): `void`

Selects rows in place of the selection of a table with rowSelection, as selectRows() of the element; an empty array
clears it.

#### Parameters

##### rows

`MODEL`[]

the rows of the page to select

#### Returns

`void`

#### Since

1.4.0

***

### setRowState()

> **setRowState**(`row`, `state`, `message?`): `void`

Shows the progress under a row while the page works on it, as while its server deletes it. removeRow() ends it, or the
state 'idle' after a failed request.

#### Parameters

##### row

`MODEL`

the row that the table shows

##### state

`BroRowState`

'loading' or 'idle'

##### message?

`string`

the message next to the paginator, as why the server has not deleted the row

#### Returns

`void`

#### Since

1.4.0

***

### showToast()

> **showToast**(`toast`): `void`

Shows a toast in the line of the paginator, as showToast() of the element: what an action did, with one action,
as Undo.

#### Parameters

##### toast

`BroToast` \| `null`

the toast, or null to hide the shown one

#### Returns

`void`

#### Since

1.4.0

***

### updateRow()

> **updateRow**(`row`, `previousRow`): `void`

Shows a row in the place of another one, as after an edit that the server has not taken.

#### Parameters

##### row

`MODEL`

the row to show

##### previousRow

`MODEL`

the row that the table shows

#### Returns

`void`

#### Since

1.4.0

## Properties

### action

> **action**: `OutputEmitterRef`\<`BroActionDetail`\<`MODEL`\>\>

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`action`](../interfaces/BroServerFacade.md#action)

***

### cols

> **cols**: `InputSignal`\<`BroCol`\<`MODEL`\>[]\>

Column definitions and UI configuration

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`cols`](../interfaces/BroServerFacade.md#cols)

***

### conf

> **conf**: `InputSignal`\<`BroConfig`\<`MODEL`\>\>

Table configuration (page size, title, etc.)

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`conf`](../interfaces/BroServerFacade.md#conf)

***

### emptyState

> **emptyState**: `InputSignal`\<`BroEmptyState` \| `undefined`\>

The state of the table for empty rows: 'not-found' for an empty answer to a query with filters; 'no-data' without it.

***

### failed

> **failed**: `InputSignal`\<`boolean`\>

A failed loading of the rows: the fail state of the table.

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`failed`](../interfaces/BroServerFacade.md#failed)

***

### filter

> **filter**: `InputSignal`\<`BroFilters`\<`MODEL`\> \| `undefined`\>

The filters of the page outside the table, for example of a filter drawer. The table takes a new value as a change
of its own filters: it filters its rows in the local mode and sends a query with them in the server mode.
A cleared filter comes as undefined, null or an empty string; false and 0 are values of a filter.

***

### loading

> **loading**: `InputSignal`\<`boolean`\>

The loading of the rows: the loading state of a table without rows, a refresh over the rows that the table shows.

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`loading`](../interfaces/BroServerFacade.md#loading)

***

### query

> **query**: `OutputEmitterRef`\<`BroQuery`\<`MODEL`, `object`\>\>

Emits table queries whenever pagination, sorting or filtering changes.
Handled by a page-level server container.

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`query`](../interfaces/BroServerFacade.md#query)

***

### rows

> **rows**: `InputSignal`\<`MODEL`[] \| `null` \| `undefined`\>

The rows of the table; without a value, as before the first value of an async pipe, the table keeps what it shows.

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`rows`](../interfaces/BroServerFacade.md#rows)

***

### rowsToAppend

> **rowsToAppend**: `InputSignal`\<`MODEL`[] \| `undefined`\>

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`rowsToAppend`](../interfaces/BroServerFacade.md#rowstoappend)

***

### tableId

> **tableId**: `InputSignal`\<`string` \| `undefined`\>

The id of the \<table-bro\> element; without it the table gives itself a unique one.

***

### theme

> **theme**: `InputSignal`\<`BroUserTheme` \| `null` \| `undefined`\>

The theme of this table; without it the table takes the theme from its config.

***

### total

> **total**: `InputSignal`\<`number` \| `undefined`\>

Total number of rows available on the server

#### Implementation of

[`BroServerFacade`](../interfaces/BroServerFacade.md).[`total`](../interfaces/BroServerFacade.md#total)
