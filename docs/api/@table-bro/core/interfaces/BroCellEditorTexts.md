# Interface: BroCellEditorTexts

The texts of Inline Editing, the editing of the cells and the adding of rows: the group cellEditor of the texts of a
config.

## Since

1.4.0

## Properties

### cellEdited

> **cellEdited**: (`title`) => `string`

The message after an edit, by the title of the column.

#### Parameters

##### title

`string`

#### Returns

`string`

***

### cellRejected

> **cellRejected**: (`title`, `error`) => `string`

The message of an edit that the server refused, by the title of the column and the error, which may be empty.

#### Parameters

##### title

`string`

##### error

`string`

#### Returns

`string`

***

### copyValue

> **copyValue**: `string`

The name of the button that copies the value of a field.

***

### fieldRequired

> **fieldRequired**: `string`

The message of an empty required field.

***

### numberInvalid

> **numberInvalid**: `string`

The message of a number field whose text is no number.

***

### removeTag

> **removeTag**: (`title`) => `string`

The name of the button that removes a tag, by its title.

#### Parameters

##### title

`string`

#### Returns

`string`

***

### rowAddCancel

> **rowAddCancel**: `string`

The button that cancels the draft.

***

### rowAddCancelled

> **rowAddCancelled**: `string`

The message after a draft is cancelled.

***

### rowAdded

> **rowAdded**: `string`

The message after a row is added.

***

### rowAddKeep

> **rowAddKeep**: `string`

The button of the dialog that keeps the draft.

***

### rowAddQuestion

> **rowAddQuestion**: `string`

The question of the dialog before the cancel of a draft.

***

### rowAddSave

> **rowAddSave**: `string`

The button that saves the draft.

***

### rowAddTitle

> **rowAddTitle**: `string`

The title of the toolbar while a draft of a new row is open.

***

### rowRemoved

> **rowRemoved**: `string`

The message after a row is deleted.

***

### rowsRemoved

> **rowsRemoved**: (`count`) => `string`

The message after several rows are deleted together, by their number: 2 deleted.

#### Parameters

##### count

`number`

#### Returns

`string`

#### Since

1.5.0

***

### undo

> **undo**: `string`

The button that takes the last change back.
