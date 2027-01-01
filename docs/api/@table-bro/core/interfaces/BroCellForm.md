# Interface: BroCellForm\<T, V\>

A form of the application as the editor of a cell: a Custom Element with a form element in it, whose fields, checks and
messages are its own. The table gives it the property editor (BroEditor), shows it in the card of the skin, and submits
its form element on Enter, on a click outside and before the save of a new row: the form checks itself then and calls
save() of its editor, or stays open. A form that the user has not opened checks nothing: required and validate check the
field of its column in the draft of a new row, which then marks the cell.

V is the value of the form: the fields of the row by default. A form with a value of its own needs both value and changes.

## Since

1.4.0

## Extends

- [`BroEditorChecks`](BroEditorChecks.md)\<`T`\>

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

### V

`V` = `unknown`

## Properties

### changes?

> `optional` **changes?**: (`value`, `row`) => `Partial`\<`T`\>

The fields of the row from the value that the form saves; without it the value itself.

#### Parameters

##### value

`V`

##### row

`Partial`\<`T`\>

#### Returns

`Partial`\<`T`\>

***

### component

> **component**: `string`

The tag of the element with the form.

***

### names?

> `optional` **names?**: `Extract`\<keyof `T`, `string`\>[]

The fields of the row that the form changes, the one of the column by default: an error of rejectRow() for any of them
marks the cell in the draft of a new row.

***

### placement?

> `optional` **placement?**: `"over"` \| `"below"`

Where the card opens: 'over' the value of the cell by default, or 'below' it, for a cell whose text no field has, as a
range of prices.

***

### required?

> `optional` **required?**: `boolean`

An empty value is an error.

#### Inherited from

[`BroEditorChecks`](BroEditorChecks.md).[`required`](BroEditorChecks.md#required)

***

### type?

> `optional` **type?**: `undefined`

A form has no type of a ready editor.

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

***

### value?

> `optional` **value?**: (`row`) => `V`

The value that the form opens with, from the row or the draft; without it the row itself.

#### Parameters

##### row

`Partial`\<`T`\>

#### Returns

`V`
