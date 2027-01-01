# Interface: BroCustomPlaceholder\<T\>

A component of the application as a placeholder.

## Since

1.4.0

## Type Parameters

### T

`T` *extends* `object` = [`BroRow`](BroRow.md)

## Properties

### component

> **component**: `string` \| [`BroCustomElementConfig`](BroCustomElementConfig.md)\<`Partial`\<`T`\>\>

The Custom Element: its tag, or its tag with its attributes and its event, as BroCol.component. The functions of the
attributes get the fields of the draft that are filled, at each change of the draft.

***

### type?

> `optional` **type?**: `undefined`

A component has no type of a ready placeholder.
