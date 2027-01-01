# Interface: BroAddRowOptions

The options of addRow().

## Since

1.4.0

## Properties

### position?

> `optional` **position?**: `number` \| `null`

The number of the row, from 1, among all the rows of the server by the filters and the sort of the table. Any number
after the loaded rows says that the row is further on, so a server may stop its count there. null for a row that the
filters leave out. The local mode does not need it.

***

### scroll?

> `optional` **scroll?**: `boolean`

false leaves the table on its page, as for a row of another user. true by default.

***

### total?

> `optional` **total?**: `number`

The number of the rows with the new one. Without it the table counts the new row itself.

***

### undo?

> `optional` **undo?**: `boolean`

false shows the message without Undo, as for a row of another user. true by default.
