# Interface: BroEditor\<T, V\>

What the table gives a form of the application, in the property editor of its element.

T is the row type of the application, and V the value of the form: the fields of the row by default.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

### V

`V` = `Partial`\<`T`\>

## Methods

### cancel()

> **cancel**(): `void`

Closes the card without its changes.

#### Returns

`void`

***

### save()

> **save**(`value`): `void`

Saves the value and closes the card. The table compares it with the row, so a value may have unchanged fields, up to
the whole row: the action bro-row-edit gets the changed ones. The form may call it later too, as after a check on a server.

#### Parameters

##### value

`V`

the value of the form

#### Returns

`void`

## Properties

### col

> `readonly` **col**: [`BroCol`](BroCol.md)\<`T`\>

The column of the cell.

***

### errors

> `readonly` **errors**: `Record`\<`string`, `string`\>

The errors that rejectRow() gave for the draft of a new row, or rejectEdit() for the row, by the names of the fields; else empty.

***

### row

> `readonly` **row**: `Partial`\<`T`\>

A copy of the row, or the fields of the draft of a new row that are filled.

***

### value

> `readonly` **value**: `V`

The value that the form opens with: a copy of the row, or what value() of the column gave.
