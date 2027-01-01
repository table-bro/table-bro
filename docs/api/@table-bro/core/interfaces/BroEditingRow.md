# Interface: BroEditingRow

A row of the body as Inline Editing reads it: the members of the slot of the row (BroRowSlot) that the module needs,
without the table behind it.

## Properties

### detailsTr

> `readonly` **detailsTr**: `HTMLElement` \| `null`

The row of the details in the body table, while the details are in the table.

***

### drawnDetailsHeight

> `readonly` **drawnDetailsHeight**: `number`

The height that the details take in the table as drawn now, in px.

***

### loadingDetails

> `readonly` **loadingDetails**: `HTMLElement` \| `null`

The element of the server details while they load.

***

### number

> `readonly` **number**: `number`

The position of the row in the displayed rows, from 1.

***

### open

> `readonly` **open**: `boolean`

The details are open or opening.

***

### row

> `readonly` **row**: [`BroRow`](BroRow.md)

The copy of the row that the table shows; appObject() of the table gives the row object of the application.

***

### tr

> `readonly` **tr**: `HTMLElement`

The row of the body table.
