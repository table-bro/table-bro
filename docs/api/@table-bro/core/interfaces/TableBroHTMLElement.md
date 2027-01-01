# Interface: TableBroHTMLElement

The \<table-bro\> element: its methods and its theme. The methods take the rows of the application of type T.

## Extends

- `HTMLElement`

## Methods

### addEventListener()

#### Call Signature

> **addEventListener**\<`T`, `A`\>(`type`, `listener`, `options?`): `void`

Adds a listener of the actions of the table; a listener that takes CustomEvent\<BroActionDetail\<Order\>\> gets
the columns and the rows of the application of type Order, and one of BroActionDetail\<Order, 'edit'\> also the data
of the actions of the table by their names.

##### Type Parameters

###### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

###### A

`A` *extends* `string` = `string`

##### Parameters

###### type

`"bro-action"`

the name of the event

###### listener

(`this`, `event`) => `void`

the listener of the event

###### options?

`boolean` \| `AddEventListenerOptions`

the options of addEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.addEventListener`

#### Call Signature

> **addEventListener**\<`K`\>(`type`, `listener`, `options?`): `void`

Adds a listener of an event of the table, typed by TableBroHTMLElementEventMap.

##### Type Parameters

###### K

`K` *extends* keyof [`TableBroHTMLElementEventMap`](TableBroHTMLElementEventMap.md)

##### Parameters

###### type

`K`

the name of the event

###### listener

(`this`, `event`) => `void`

the listener of the event

###### options?

`boolean` \| `AddEventListenerOptions`

the options of addEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.addEventListener`

#### Call Signature

> **addEventListener**(`type`, `listener`, `options?`): `void`

Adds a listener of any other event.

##### Parameters

###### type

`string`

the name of the event

###### listener

`EventListenerOrEventListenerObject`

the listener of the event

###### options?

`boolean` \| `AddEventListenerOptions`

the options of addEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.addEventListener`

***

### addRow()

> **addRow**\<`T`\>(`row`, `options?`): `void`

Adds a row in its place, with a message: the table shows its page when that one is before the shown one, or the next one
and loaded, and the row opens there after the scroll. A row further on, one outside the loaded rows and one that the
filters leave out have the message only. The answer to bro-row-add closes the draft too, and a row from another source
keeps a draft that the user still fills. The local mode knows the place of the row by its filters and sort.

In the server mode only the server knows it: options.position. Without it the table asks for the shown page again, by
the usual query, and the row opens when the answer has it. The rows of the server mode need an id: without it the
table asks for the first page again. A row whose id the table has already only changes, without a message.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### row

`T`

the saved row of the application, with the fields that the server gave it, as its id

##### options?

[`BroAddRowOptions`](BroAddRowOptions.md)

the place of the row in the server mode, and what the table does for a row of another user

#### Returns

`void`

#### Since

1.4.0

***

### appendRows()

> **appendRows**\<`T`\>(`rows`, `options`): `void`

Adds the rows of the next page in the server mode. The local mode adds the rows to its rows and shows them through
its filters and sort, on the shown page.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### rows

`T`[]

the rows of the page

##### options

[`BroAppendRowsOptions`](BroAppendRowsOptions.md)

the number of the rows of the query on the server

#### Returns

`void`

***

### configure()

> **configure**\<`T`\>(`options`): `void`

Creates the table with its columns, its first rows and its config. New columns or a new config need a new table.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### options

[`BroConfigureOptions`](BroConfigureOptions.md)\<`T`\>

the columns, the rows and the config; without rows the table shows its loading state

#### Returns

`void`

***

### openRowDraft()

> **openRowDraft**(): `void`

Opens the draft of a new row under the header, as the button of the toolbar with the event bro-row-add-open does.

#### Returns

`void`

#### Since

1.4.0

***

### rejectEdit()

> **rejectEdit**\<`T`\>(`edit`, `errors?`, `message?`): `void`

Refuses an edit (bro-row-edit) that the table shows already: the cell takes its previous value back and shows that it
has an error, and the message next to the paginator tells it. The user may be in another cell by then: its open editor
and the focus stay. The cell opens with the refused value and its error, so the user corrects it and does not type it again.
Later edits of the row stay, and a refusal of a value that the user has changed again does nothing.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### edit

[`BroRowEditData`](BroRowEditData.md)\<`T`\>

the data of the bro-row-edit event

##### errors?

`Record`\<`string`, `string`\>

the messages by the fields of the row, none for an error that belongs to no field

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

Refuses the draft of a new row (bro-row-add): it stays open with its values, and its cells show the errors. A draft
waits for addRow() or rejectRow(), so a failed request ends with rejectRow() too. For a row that did not come from the
draft, as from a button of the application, it shows the message only.

#### Parameters

##### errors?

`Record`\<`string`, `string`\>

the messages by the fields of the row, none for an error that belongs to no field

##### message?

`string`

the message next to the paginator, the errors of the fields by default

#### Returns

`void`

#### Since

1.4.0

***

### removeEventListener()

#### Call Signature

> **removeEventListener**\<`T`, `A`\>(`type`, `listener`, `options?`): `void`

Removes a listener of the actions of the table.

##### Type Parameters

###### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

###### A

`A` *extends* `string` = `string`

##### Parameters

###### type

`"bro-action"`

the name of the event

###### listener

(`this`, `event`) => `void`

the listener of the event

###### options?

`boolean` \| `EventListenerOptions`

the options of removeEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.removeEventListener`

#### Call Signature

> **removeEventListener**\<`K`\>(`type`, `listener`, `options?`): `void`

Removes a listener of an event of the table.

##### Type Parameters

###### K

`K` *extends* keyof [`TableBroHTMLElementEventMap`](TableBroHTMLElementEventMap.md)

##### Parameters

###### type

`K`

the name of the event

###### listener

(`this`, `event`) => `void`

the listener of the event

###### options?

`boolean` \| `EventListenerOptions`

the options of removeEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.removeEventListener`

#### Call Signature

> **removeEventListener**(`type`, `listener`, `options?`): `void`

Removes a listener of any other event.

##### Parameters

###### type

`string`

the name of the event

###### listener

`EventListenerOrEventListenerObject`

the listener of the event

###### options?

`boolean` \| `EventListenerOptions`

the options of removeEventListener of the DOM

##### Returns

`void`

##### Overrides

`HTMLElement.removeEventListener`

***

### removeRow()

> **removeRow**\<`T`\>(`row`, `options?`): `void`

Takes a row out of the table, as after the server deleted it: the row closes in its place, and the rows below move
up. In the server mode a page that misses a row then asks for it first, by the usual query of the page, and takes only
the rows that it does not have from the answer: the row closes with its progress when the next one can come up. The rows of the server mode need an id: without it the table asks for
the first page again. A message with the undo tells that the row is gone (bro-row-remove-undo).

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### row

`T`

the row of the application that the table shows, or another object with its id

##### options?

[`BroRemoveRowOptions`](BroRemoveRowOptions.md)

undo: false for a row that another user has deleted

#### Returns

`void`

#### Since

1.4.0

***

### removeRows()

> **removeRows**\<`T`\>(`rows`, `options?`): `void`

Takes several rows out of the table together, as the selected ones: they close at the same time, as removeRow() closes
one, with one message for all of them. Its undo opens them in their places again (bro-row-remove-undo).

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### rows

`T`[]

the rows of the application that the table shows, or other objects with their ids

##### options?

[`BroRemoveRowOptions`](BroRemoveRowOptions.md)

undo: false for rows that another user has deleted

#### Returns

`void`

#### Since

1.5.0

***

### replaceRows()

> **replaceRows**\<`T`\>(`rows`, `options?`): `void`

Replaces the rows of the table; an empty array shows the empty state.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### rows

`T`[]

the new rows of the application

##### options?

[`BroReplaceRowsOptions`](BroReplaceRowsOptions.md)

in the server mode the number of the rows of the query and the state of an empty answer

#### Returns

`void`

***

### selectRows()

> **selectRows**\<`T`\>(`rows`): `void`

Selects rows of a table with rowSelection in place of its selection; the table finds them by their ids, else by their
objects. A row that the server mode has not loaded is left out. An empty array clears the selection, as after an action
that keeps the rows in the table.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### rows

`T`[]

the rows of the application to select

#### Returns

`void`

#### Since

1.4.0

***

### setRowState()

> **setRowState**\<`T`\>(`row`, `state`, `message?`): `void`

The state of one row while the application works on it, as while its server deletes it: 'loading' shows the progress
under the row, and its cells take no click and no key. removeRow() ends it, or 'idle' after a failed request. The query
of a next page of the server mode waits for this end.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### row

`T`

the row of the application that the table shows, or another object with its id

##### state

[`BroRowState`](../type-aliases/BroRowState.md)

'loading' or 'idle'

##### message?

`string`

the message next to the paginator, as why the server has not deleted the row

#### Returns

`void`

#### Since

1.4.0

***

### setState()

> **setState**(`state`): `void`

Shows a state of the loading of the application. In the server mode 'fail' after a query of a page shows the failure
in the place of its rows that are not loaded: the loaded rows and the selection stay, and the paginator goes back to them.

#### Parameters

##### state

[`BroTableState`](../type-aliases/BroTableState.md)

loading without rows, refreshing over the rows, fail, or idle, which ends a refresh

#### Returns

`void`

***

### showToast()

> **showToast**(`toast`): `void`

Shows a toast in the line of the paginator, as the snackbar of Material: what an action did, with one action, as
Undo after a deletion. A new toast takes the place of the shown one.

#### Parameters

##### toast

[`BroToast`](BroToast.md) \| `null`

the toast, or null to hide the shown one

#### Returns

`void`

#### Since

1.4.0

***

### updateRow()

> **updateRow**\<`T`\>(`row`, `previousRow`): `void`

Replaces one row of the application by another in its place: the cells of the row render again, and the row keeps
its place until the next sort or filter. An edit that the server refuses goes back by rejectEdit(). When
the user has edited the row again meanwhile, only the fields in which the two rows differ change, and the later edits
stay. A row that the table does not have changes nothing.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### row

`T`

the new row of the application

##### previousRow

`T`

the row of the application that goes, as row of the bro-row-edit event

#### Returns

`void`

#### Since

1.4.0

## Properties

### theme

> **theme**: [`BroUserTheme`](../type-aliases/BroUserTheme.md) \| `null`

The theme of this table; reflects the theme attribute. null returns the theme from config.theme.
