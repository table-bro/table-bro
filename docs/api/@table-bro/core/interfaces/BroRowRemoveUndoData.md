# Interface: BroRowRemoveUndoData\<T\>

The data of the bro-row-remove-undo event.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### query

> **query**: [`BroRowsQuery`](../type-aliases/BroRowsQuery.md)\<`T`\>

The filters and the sort of the table: the server finds the position of the restored row by them, for addRow().

***

### row

> **row**: `T`

The row object that the table showed; the first one of removeRows().

***

### rows

> **rows**: `T`[]

The row objects of removeRows(), or the one of removeRow().

#### Since

1.5.0
