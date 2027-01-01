# Interface: BroRowAddData\<T\>

The data of the bro-row-add event.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### query

> **query**: [`BroRowsQuery`](../type-aliases/BroRowsQuery.md)\<`T`\>

The filters and the sort of the table: the server finds the position of the saved row by them, for addRow().

***

### row

> **row**: `Partial`\<`T`\>

The fields of the draft with their values.
