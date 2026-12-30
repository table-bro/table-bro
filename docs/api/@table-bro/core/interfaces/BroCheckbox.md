# Interface: BroCheckbox

The checkbox element of a skin, for the selection of rows. The table gives it its state as attributes, 'true' or
'false'. The element shows a change of the user at once and sends it as the event bro-checkbox, whose detail is
whether it is checked; a click on an indeterminate checkbox checks it.

## Since

1.4.0

## Properties

### checked

> **checked**: `boolean`

Whether the checkbox is checked.

***

### disabled

> **disabled**: `boolean`

Whether it takes no changes, as without rows on the page.

***

### indeterminate

> **indeterminate**: `boolean`

Whether it shows that a part of its rows is selected, in place of checked.

***

### label

> **label**: `string`

The name of the checkbox for screen readers.
