# Interface: BroRowContextMenuTarget\<T\>

What the context menu of a row is for.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### col

> **col**: [`BroCol`](BroCol.md)

The column under the pointer; the button More has a column of the table itself. It is a BroCol of any row: with the
column of T a config for any row would not fit a table of Order.

***

### row

> **row**: `T`

The row under the pointer, or of the button More.

***

### rows

> **rows**: `T`[]

The rows that the action is for: all the selected ones when the row is one of them, else the row alone.
