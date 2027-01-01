# Interface: BroRowAddConfig

The adding of rows.

## Since

1.4.0

## Properties

### cancel?

> `optional` **cancel?**: `"undo"` \| `"dialog"`

What the cancel of a filled draft does: 'undo', by default, closes it at once with a message that brings it back;
'dialog' asks first. An empty draft closes at once in both.

***

### dialogArea?

> `optional` **dialogArea?**: [`BroDialogArea`](../type-aliases/BroDialogArea.md)

What the dialog of cancel: 'dialog' lies over: 'page', by default, is the modal dialog of Material Design, which
takes the whole page until its answer; 'table' puts the dialog and its scrim over the table only, and the page
around the table stays in use.
