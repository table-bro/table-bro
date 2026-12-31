# Interface: BroToast

A toast of showToast().

## Since

1.4.0

## Properties

### action?

> `optional` **action?**: `Pick`\<[`BroButton`](BroButton.md), `"buttonTitle"` \| `"eventType"`\>

The action of the toast, as Undo: a text button that hides the toast and sends its eventType as a bro-action
event. A toast with an action stays until the user presses it or selects the first row, one without it goes by itself.

***

### duration?

> `optional` **duration?**: `number`

The time that a toast without an action shows, in ms, 5000 by default.

***

### text

> **text**: `string`

The text of the toast; screen readers say it.
