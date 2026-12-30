# Interface: BroToolbarSelectionAttributes

What the main toolbar element of a skin takes as the toolbar of the selection. The table makes a second element of
components.toolbarMain while rows are selected and gives it these attributes, next to buttons. The element shows then
a close button in place of its search. It sends both of its own actions as the event bro-toolbar, like the ones of
its buttons: events.toolbarSelectionCloseEvent and events.toolbarSelectionAllEvent.

## Since

1.4.0

## Properties

### select-all?

> `optional` **select-all?**: `string`

The title of the button that selects all the rows, as Select all 430, with the class bro-toolbar-select-all, by which
the table finds the focus in it. The attribute comes, changes and goes while the element stays; without it there is no button.

***

### selection

> **selection**: `string`

The title in place of toolbarTitle, as 5 selected. It changes with the selected rows; without it the element is the main toolbar.
