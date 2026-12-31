# Interface: BroRowContextMenuConfig\<T\>

The context menu of the rows.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### moreButton?

> `optional` **moreButton?**: `boolean`

Shows the button More (three dots) in each row, which opens the same menu as a right click, true by default: in the
last column, or before a last column of bro-details-button. It is the way to the menu for the keyboard and on an iPhone
and an iPad, where a long press does not open it. On Android a long press opens it too.

***

### options

> **options**: [`BroMenuOption`](../type-aliases/BroMenuOption.md)[] \| ((`target`) => [`BroMenuOption`](../type-aliases/BroMenuOption.md)[])

The items: a list, or a function of the row, which the table calls when the menu opens. An item sends its value as
a bro-action event with the rows and with the row and the column as data. Without items the browser shows its menu.

***

### selectOnRightClick?

> `optional` **selectOnRightClick?**: `boolean`

In a table with rowSelection a right click on a row out of the selection selects this row in place of it, true by
default. With false the menu is for this row alone, and the selection stays.
