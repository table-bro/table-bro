# Interface: BroRowsActionData\<T\>

The data of an action for several rows, of the context menu of a row or of the toolbar of the selection: the column and
the row as in the data of a cell, and the rows.

## Since

1.4.0

## Extends

- [`BroCellActionData`](BroCellActionData.md)\<`T`\>

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### col

> **col**: [`BroCol`](BroCol.md)\<`T`\>

The column object of the application.

#### Inherited from

[`BroCellActionData`](BroCellActionData.md).[`col`](BroCellActionData.md#col)

***

### row

> **row**: `T`

The row object of the application.

#### Inherited from

[`BroCellActionData`](BroCellActionData.md).[`row`](BroCellActionData.md#row)

***

### rows?

> `optional` **rows?**: `T`[]

The rows that the action is for; a cell gives none. The context menu of a row gives all the selected ones when its row
is one of them, else the row alone. A button of components.toolbarSelection gives the selected rows, without col and row.
