# Type Alias: BroMenuOption

> **BroMenuOption** = [`BroDropdownOption`](BroDropdownOption.md) & `object`

An item of the context menu of a row: an item of a list, whose value is the action that the table sends, with more
properties of the menus of Material.

## Type Declaration

### checked?

> `optional` **checked?**: `boolean`

Whether the item with a type has its check mark now. The table does not change it: the item sends its value, the
application changes its data, and the next menu takes the state from options.

### disabled?

> `optional` **disabled?**: `boolean`

The item is grey and cannot be chosen, as Delete without the right to it.

### trailingIconHTML?

> `optional` **trailingIconHTML?**: `string`

An icon at the right edge of the item, as iconHTML at the left one: a lock, or a link that opens a new tab.

### trailingText?

> `optional` **trailingText?**: `string`

A secondary text at the right edge of the item, as its shortcut ⌘C. It is a hint alone: the table does not listen to the keys.

### type?

> `optional` **type?**: `"checkbox"` \| `"radio"`

An item that shows a state by a check mark. checkbox is a state of its own, as Pinned; radio is one of a few values of
which one is checked, as the department of an employee. Without it the item is a plain command.

## Since

1.4.0
