# Interface: BroInlineEditingModule

The Inline Editing module for one skin: every table of the skin gets its own Inline Editing when it renders.

## Methods

### create()

> **create**(`table`): [`BroInlineEditing`](BroInlineEditing.md)

Creates Inline Editing of one table; the controller of the table calls it once.

#### Parameters

##### table

[`BroInlineEditingTable`](BroInlineEditingTable.md)

what the table gives Inline Editing

#### Returns

[`BroInlineEditing`](BroInlineEditing.md)
