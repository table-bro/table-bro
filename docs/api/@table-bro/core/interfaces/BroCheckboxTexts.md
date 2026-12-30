# Interface: BroCheckboxTexts

The names of the checkboxes of the selection for screen readers, components.checkbox of a skin: the group checkbox of
the texts of a config.

## Since

1.4.0

## Methods

### rowLabel()

> **rowLabel**(`row`): `string`

The checkbox of a row, as (row: Order) =\> `Select order ${row.id}`; Select row by default.

#### Parameters

##### row

`object`

the row of the application

#### Returns

`string`

## Properties

### allLabel

> **allLabel**: `string`

The checkbox of the header, which selects the rows of the page: Select all rows on the page.
