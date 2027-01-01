# Interface: BroSelectEditor\<T\>

The ready editor of one of the options, a dropdown.

## Since

1.4.0

## Extends

- [`BroEditorChecks`](BroEditorChecks.md)\<`T`\>

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### options

> **options**: (`string` \| [`BroEditorOption`](BroEditorOption.md))[]

The options. A string is the value and the title of its option.

***

### required?

> `optional` **required?**: `boolean`

An empty value is an error.

#### Inherited from

[`BroEditorChecks`](BroEditorChecks.md).[`required`](BroEditorChecks.md#required)

***

### type

> **type**: `"select"`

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
