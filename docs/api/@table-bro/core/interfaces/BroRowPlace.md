# Interface: BroRowPlace

The place of a new row.

## Properties

### index?

> `optional` **index?**: `number`

The local mode: its index among the rows of the application, the first one by default.

***

### position?

> `optional` **position?**: `number` \| `null`

The server mode: its number among all the rows of the server, from 1; null for a row that the filters leave out.

***

### total?

> `optional` **total?**: `number`

The server mode: the number of all the rows with it.
