# Interface: BroRowContextMenuElement

The menu element of a skin, for the context menu of a row. The table makes it when the menu opens and gives it its
properties before it connects; the element opens its menu at once and focuses its first item. It sends the event
bro-menu once, when the menu closes: its detail is the value of the chosen item, or null. The table removes the element
when the row leaves, and keeps a closed one for the animation of the library until the next menu.

## Since

1.4.0

## Properties

### anchor

> **anchor**: `Pick`\<`DOMRect`, `"x"` \| `"y"` \| `"width"` \| `"height"`\>

The place of the menu in the window, in px: a point of a right click, without a size, or the box of the button More.

***

### label

> **label**: `string`

The name of the menu for screen readers.

***

### options

> **options**: [`BroMenuOption`](../type-aliases/BroMenuOption.md)[]

The items of the menu.
