# Interface: BroInlineEditing

Inline Editing of one table, as the controller of the table calls it: only the signatures. The module
@table-bro-extended/inline-editing implements and describes them. A member that a later 1.x adds is optional, and the
core calls it only when the module has it: an older module works with a newer core.

## Methods

### addRow()

> **addRow**(`row`, `options`): `void`

The body of the public addRow().

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

##### options

[`BroAddRowOptions`](BroAddRowOptions.md)

its place in the server mode, the scroll and the undo

#### Returns

`void`

***

### changed()

> **changed**(): `void`

The table has written a change: an open editor follows its cell into a body that was rendered anew.

#### Returns

`void`

***

### changing()

> **changing**(`keepsMotion`): `void`

The table is about to write a change: a row that still opens or closes ends its motion.

#### Parameters

##### keepsMotion

`boolean`

the change leaves the shown rows in their places, so the motion goes on

#### Returns

`void`

***

### mounted()

> **mounted**(): `void`

The table has rendered its regions: the module listens to the cells.

#### Returns

`void`

***

### openRowDraft()

> **openRowDraft**(): `void`

The body of the public openRowDraft(), and of the event bro-row-add-open of a button of the toolbar.

#### Returns

`void`

***

### rejectEdit()

> **rejectEdit**(`edit`, `errors`, `message?`): `void`

The body of the public rejectEdit().

#### Parameters

##### edit

[`BroRowEditData`](BroRowEditData.md)

the data of the event of the edit

##### errors

`Record`\<`string`, `string`\>

the messages by the fields of the row

##### message?

`string`

the message of the table, instead of the errors of the fields

#### Returns

`void`

***

### rejectRow()

> **rejectRow**(`errors`, `message?`): `void`

The body of the public rejectRow().

#### Parameters

##### errors

`Record`\<`string`, `string`\>

the messages by the fields of the row

##### message?

`string`

the message of the table, instead of the errors of the fields

#### Returns

`void`

***

### removeRow()

> **removeRow**(`row`, `options`): `void`

The body of the public removeRow().

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

##### options

[`BroRemoveRowOptions`](BroRemoveRowOptions.md)

the undo

#### Returns

`void`

***

### removeRows()

> **removeRows**(`rows`, `options`): `void`

The body of the public removeRows().

#### Parameters

##### rows

[`BroRow`](BroRow.md)[]

the row objects of the application

##### options

[`BroRemoveRowOptions`](BroRemoveRowOptions.md)

the undo

#### Returns

`void`

***

### rowsChanging()

> **rowsChanging**(): `void`

A sort, a filter, a page or details move the cells: the open editor goes.

#### Returns

`void`

***

### rowsFound()

> **rowsFound**(`answer`, `start`, `total`, `last`): `boolean`

The answer to the query of findRows(), or none when the query has failed.

#### Parameters

##### answer

[`BroRow`](BroRow.md)[]

the rows of the page

##### start

`number`

the number of the rows before the page

##### total

`number` \| `undefined`

the number of the rows of the query

##### last

`boolean`

no other loaded page may have the rows

#### Returns

`boolean`

the module looks for more rows in the other pages

***

### rowsLoaded()

> **rowsLoaded**(): `void`

The server mode has got the rows that the page missed for the deleted ones, or gets none: the deleted rows close.

#### Returns

`void`

***

### rowsLoading()

> **rowsLoading**(): `void`

The server mode asks for a page or gets one: the new rows that wait for a motion join the table first, as its total counts them.

#### Returns

`void`

***

### rowsReplacing()

> **rowsReplacing**(): `void`

The application gives other rows or a state by replaceRows() or setState(): the open editor goes, and so does the undo
of a change of a row that the table has no more.

#### Returns

`void`

***

### setRowState()

> **setRowState**(`row`, `state`, `message?`): `void`

The body of the public setRowState().

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

##### state

[`BroRowState`](../type-aliases/BroRowState.md)

the progress under the row, or its end

##### message?

`string`

the message next to the paginator

#### Returns

`void`

***

### updateRow()

> **updateRow**(`row`, `previousRow`): `void`

The body of the public updateRow().

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application that comes

##### previousRow

[`BroRow`](BroRow.md)

the row object of the application that the table shows

#### Returns

`void`
