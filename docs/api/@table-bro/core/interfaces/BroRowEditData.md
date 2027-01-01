# Interface: BroRowEditData\<T\>

The data of the bro-row-edit event.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### changes

> **changes**: `Partial`\<`T`\>

The changed fields of the row with their new values: one for a cell with one field. An empty number is null, and so is a field that the undo takes out again.

***

### col

> **col**: [`BroCol`](BroCol.md)\<`T`\>

The column object of the application.

***

### previousRow

> **previousRow**: `T`

The row object before the edit; the table does not change it.

***

### row

> **row**: `T`

The new row object: a copy of the previous one with the changes. The table shows it, and the rows of the application
stay as they are: the application takes it into its own rows. The copy keeps the class of the row, but a class with
private fields (#field) can not be copied: its rows can not be edited.

***

### undo?

> `optional` **undo?**: `boolean`

The edit is the undo of the last one.
