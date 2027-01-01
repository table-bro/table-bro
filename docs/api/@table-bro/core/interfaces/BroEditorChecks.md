# Interface: BroEditorChecks\<T\>

The checks of the ready editors, and of the field of the column of a form before the save of a new row.

## Since

1.4.0

## Extended by

- [`BroCellForm`](BroCellForm.md)
- [`BroInputEditor`](BroInputEditor.md)
- [`BroSelectEditor`](BroSelectEditor.md)
- [`BroTagsEditor`](BroTagsEditor.md)

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### required?

> `optional` **required?**: `boolean`

An empty value is an error.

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
