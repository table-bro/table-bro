# Interface: BroInputEditor\<T\>

The ready editor of a text, and of a number in a column with dataType: 'number' or with a number in the row.

## Since

1.4.0

## Extends

- [`BroEditorChecks`](BroEditorChecks.md)\<`T`\>

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### copy?

> `optional` **copy?**: `boolean`

A button that copies the value.

***

### fractionDigits?

> `optional` **fractionDigits?**: `number`

The digits after the point that a number opens with, as 2 of a price: the text of its cell and of its field are the same.

***

### required?

> `optional` **required?**: `boolean`

An empty value is an error.

#### Inherited from

[`BroEditorChecks`](BroEditorChecks.md).[`required`](BroEditorChecks.md#required)

***

### type

> **type**: `"input"`

The type of the editor.

***

### validate?

> `optional` **validate?**: (`value`, `row`) => `string` \| `null` \| `undefined`

The check of the application: the message of an error, or nothing for a good value. The draft of a new row has only
the fields that are filled. The type of a method, whose parameters TypeScript checks both ways.

#### Parameters

##### value

`unknown`

##### row

`Partial`\<`T`\>

#### Returns

`string` \| `null` \| `undefined`

#### Inherited from

[`BroEditorChecks`](BroEditorChecks.md).[`validate`](BroEditorChecks.md#validate)
