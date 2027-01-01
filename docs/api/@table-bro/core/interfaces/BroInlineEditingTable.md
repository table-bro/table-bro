# Interface: BroInlineEditingTable

What a table gives Inline Editing: its rows and columns, the elements around them, the motion, and the changes of its
rows. The type is written out, so the public types show the contract and not the context of the table behind it.

## Methods

### animate()

> **animate**(`key`, `params`): `void`

Starts an eased animation; a run with the same key replaces the previous one.

#### Parameters

##### key

`string`

the key of the animation

##### params

`BroAnimateParams`

its parameters

#### Returns

`void`

***

### appObject()

> **appObject**\<`T`\>(`object`): `T`

The object of the application behind a row or a column that the table copied.

#### Type Parameters

##### T

`T` *extends* `object`

#### Parameters

##### object

`T`

a row or a column of the table

#### Returns

`T`

***

### bodyHeight()

> **bodyHeight**(): `number`

The height of the body container as drawn now, in px.

#### Returns

`number`

***

### cancelAnimation()

> **cancelAnimation**(`key`): `void`

Ends an animation where it is.

#### Parameters

##### key

`string`

the key of the animation

#### Returns

`void`

***

### cellOf()

> **cellOf**(`tr`, `column`): `HTMLElement` \| `null`

The cell of a column in a row.

#### Parameters

##### tr

`Element`

a row of the body, or one with the cells of createCell()

##### column

[`BroEditingColumn`](BroEditingColumn.md)

the column

#### Returns

`HTMLElement` \| `null`

***

### columnOf()

> **columnOf**(`cell`): [`BroEditingColumn`](BroEditingColumn.md) \| `undefined`

The column of a cell.

#### Parameters

##### cell

`Element`

a cell of the body or of createCell()

#### Returns

[`BroEditingColumn`](BroEditingColumn.md) \| `undefined`

***

### createCell()

> **createCell**(`column`, `row`): `HTMLElement`

A cell of a column with its content, as the cells of the body: a cell of a column with an editor takes the focus.

#### Parameters

##### column

[`BroEditingColumn`](BroEditingColumn.md)

the column

##### row

[`BroRow`](BroRow.md)

the values of the cell

#### Returns

`HTMLElement`

***

### createRow()

> **createRow**(): `HTMLElement`

An empty row with the classes of the skin.

#### Returns

`HTMLElement`

***

### createTable()

> **createTable**(`body`): `object`

An empty table with the classes of the skin, whose cells take the widths of the columns.

#### Parameters

##### body

`boolean`

with the class of the body table too, for rows of the body

#### Returns

##### table

> **table**: `HTMLElement`

The table.

##### tbody

> **tbody**: `HTMLElement`

Its empty row group.

***

### endRefresh()

> **endRefresh**(): `void`

State phase of the server mode: the end of startRefresh() without new rows, unless the table waits for a page too.

#### Returns

`void`

***

### fillPage()

> **fillPage**(`check`): `void`

The server mode asks the application for the page that waited for holdPages(), or for the rows that the shown page misses after insertRow() or removeRow(), an
update of its own. The shown rows stay, the new ones follow them. The local mode has them already.

#### Parameters

##### check

`boolean`

asks in any case, for the total after a row that the table has not loaded

#### Returns

`void`

***

### findRows()

> **findRows**(): `void`

The server mode asks for the shown page and then for other loaded ones, whose answers tell the places of new rows (rowsFound). An update of its own.

#### Returns

`void`

***

### headerContainer()

> **headerContainer**(): `HTMLElement`

The container of the header.

#### Returns

`HTMLElement`

***

### holdPages()

> **holdPages**(`count`): `void`

State phase of the server mode: the number of the shown rows that the application still works on. The query of a page
that the user asks for meanwhile waits for them, as the deletion moves the pages of the server.

#### Parameters

##### count

`number`

the number of the rows

#### Returns

`void`

***

### holds()

> **holds**(`row`): `boolean`

The table can add or remove the row itself: always in the local mode, and in the server mode while it shows rows that
all have an id, by which it knows them in the answers of the server.

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

#### Returns

`boolean`

***

### idle()

> **idle**(): `boolean`

The table shows its rows, or that it has none: it neither loads nor failed.

#### Returns

`boolean`

***

### indexOf()

> **indexOf**(`row`): `number`

The index of a row among the rows of the application, or -1.

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

#### Returns

`number`

***

### insertRow()

> **insertRow**(`row`, `page`, `place`): `void`

State phase: a new row joins the rows of the application in its place. A row that rowNumberOf() does not know changes the
total of the server mode only.

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

##### page

`number`

the page that the table shows then

##### place

[`BroRowPlace`](BroRowPlace.md)

its place

#### Returns

`void`

***

### leaveRow()

> **leaveRow**(`row`): `void`

State phase of the server mode: the server has deleted the row, which stays shown until leavingRows() gives it.

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

#### Returns

`void`

***

### leavingRows()

> **leavingRows**(): [`BroRow`](BroRow.md)[]

The deleted rows of the server mode that may close now: the page has the rows for their places.

#### Returns

[`BroRow`](BroRow.md)[]

***

### moveBodyHeight()

> **moveBodyHeight**(`height`): `void`

The body moves to its height from another one.

#### Parameters

##### height

`number`

the height that the body starts from, in px

#### Returns

`void`

***

### page()

> **page**(): `object`

The shown page: its number, and its place among the row numbers. The last page may have fewer rows than its place.

#### Returns

##### end

> **end**: `number`

The number of the last row that the page has room for.

##### number

> **number**: `number`

The number of the page, from 1.

##### start

> **start**: `number`

The number of the row before the page.

##### total?

> `optional` **total?**: `number`

The number of the rows of all the pages, when the table knows it.

***

### query()

> **query**(): [`BroRowsQuery`](../type-aliases/BroRowsQuery.md)

The filters and the sort of the table.

#### Returns

[`BroRowsQuery`](../type-aliases/BroRowsQuery.md)

***

### reload()

> **reload**(`reason`): `void`

The server mode asks the application for the first page again, with the filters and the sort: an update of its own.

#### Parameters

##### reason

`string`

the name of the change in the debug line

#### Returns

`void`

***

### removeRow()

> **removeRow**(`row`): `void`

State phase: a row leaves the rows of the application, in the server mode after leaveRow().

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

#### Returns

`void`

***

### renderReplacedRow()

> **renderReplacedRow**(`frame`): `void`

Render phase: the rows after replaceRow(), each in its place with its open details.

#### Parameters

##### frame

[`BroFrame`](BroFrame.md)

the phases of the update

#### Returns

`void`

***

### renderRows()

> **renderRows**(`frame`): `void`

Render phase: the rows after insertRow() or removeRow(), with the paginator of their number.

#### Parameters

##### frame

[`BroFrame`](BroFrame.md)

the phases of the update

#### Returns

`void`

***

### renderStatus()

> **renderStatus**(): `void`

Render phase: the progress of the header, the overlay and the paginator after startRefresh() or endRefresh().

#### Returns

`void`

***

### replaceRow()

> **replaceRow**(`previousRow`, `row`): `void`

State phase: a row in the place of a shown one. The rows keep their order until the next sort or filter.

#### Parameters

##### previousRow

[`BroRow`](BroRow.md)

the row object of the application that goes

##### row

[`BroRow`](BroRow.md)

the row object of the application that comes

#### Returns

`void`

***

### replaceToolbar()

> **replaceToolbar**(`toolbar`): `void`

Shows a toolbar in the place of the main one or of the search. A table without a toolbar shows none.

#### Parameters

##### toolbar

`HTMLElement`

the toolbar element

#### Returns

`void`

***

### restoreToolbar()

> **restoreToolbar**(`focus`): `void`

The main toolbar comes back in the place of the one of replaceToolbar().

#### Parameters

##### focus

`boolean`

gives the focus to the button that had it before replaceToolbar()

#### Returns

`void`

***

### rowNumberOf()

> **rowNumberOf**(`row`, `place`): `number` \| `undefined`

The number that a new row would have among the shown rows, from 1, or none for a row that they would not have.

#### Parameters

##### row

[`BroRow`](BroRow.md)

the row object of the application

##### place

[`BroRowPlace`](BroRowPlace.md)

its place

#### Returns

`number` \| `undefined`

***

### rows()

> **rows**(): readonly [`BroEditingRow`](BroEditingRow.md)[]

The rows of the body by their positions: the row number n at n - 1; none while the body shows a state.

#### Returns

readonly [`BroEditingRow`](BroEditingRow.md)[]

***

### showPage()

> **showPage**(`page`, `onEnd`): `void`

The rows scroll to a page that is loaded, as by the paginator: an update of its own.

#### Parameters

##### page

`number`

the number of the page, from 1

##### onEnd

() => `void`

runs when the scroll ends, also when another change of the table ends it; it may still be in its update

#### Returns

`void`

***

### showToast()

> **showToast**(`toast`): () => `void`

Shows a toast in the line of the paginator, in place of the shown one, with the look of the toasts of the application.

#### Parameters

##### toast

[`BroEditingToast`](BroEditingToast.md)

the toast

#### Returns

hides this toast, and does nothing when it is gone or another one took its place

() => `void`

***

### startRefresh()

> **startRefresh**(): `void`

State phase of the server mode: the table waits for replaceRows(), or for endRefresh().

#### Returns

`void`

***

### tableContainer()

> **tableContainer**(): `HTMLElement`

The container of the header and of the body; the draft of a new row lies in it too.

#### Returns

`HTMLElement`

## Properties

### columns

> `readonly` **columns**: readonly [`BroEditingColumn`](BroEditingColumn.md)[]

The columns in their order, the service column of the row numbers included.

***

### config

> `readonly` **config**: [`BroResolvedConfig`](BroResolvedConfig.md)

The config of the table, with its texts.

***

### dom

> `readonly` **dom**: [`BroDom`](../classes/BroDom.md)

Creates the nodes of the module in the document of the host.

***

### host

> `readonly` **host**: `HTMLElement`

The element of the table: the module appends its overlays to it and sends its actions from it.

***

### signal

> `readonly` **signal**: `AbortSignal`

The lifecycle of the current connection: the listeners of the module end with it.

***

### styles

> `readonly` **styles**: `Readonly`\<\{ `detailsDuration`: `number`; `detailsEasing`: (`x`) => `number`; `rowHeight`: `number`; \}\>

The row height and the motion of the eased details of the skin, in px and ms.

***

### update

> `readonly` **update**: [`BroUpdater`](../type-aliases/BroUpdater.md)

Runs one change of the table in its phases: the state, the writes, the reads, the animations and the events.
