# Interface: BroEditingToast

A toast of Inline Editing in the line of the paginator.

## Properties

### action?

> `optional` **action?**: `object`

The action, as Undo: its button hides the toast first.

#### buttonTitle

> **buttonTitle**: `string`

The title of the button.

#### onClick()

> **onClick**(): `void`

The press of the button.

##### Returns

`void`

***

### duration?

> `optional` **duration?**: `number`

The time that the toast shows, in ms, which waits while the pointer or the focus is in it. Without it the toast stays
until the user closes it or another one comes, as one that tells what is wrong.

***

### text

> **text**: `string`

The text; screen readers say it.
