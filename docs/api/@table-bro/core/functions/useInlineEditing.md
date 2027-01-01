# Function: useInlineEditing()

> **useInlineEditing**(`skin`, `impl`): `void`

Connects the Inline Editing module for a skin: every table with this skin that renders afterwards gets its own Inline
Editing. The entry of the module for the skin calls it, as a skin calls registerSkin().

## Parameters

### skin

`string`

the name of the skin in config.skin

### impl

[`BroInlineEditingModule`](../interfaces/BroInlineEditingModule.md)

the module with the elements of the skin

## Returns

`void`

## Since

1.4.0
