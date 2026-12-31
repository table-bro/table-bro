# Interface: BroRowContextMenuTexts

The texts of the context menu of a row, components.rowContextMenu of a skin: the group rowContextMenu of the texts of a
config.

## Since

1.4.0

## Methods

### label()

> **label**(`row`): `string`

The name of the button More of a row and of its menu for screen readers, as (row: Order) =\> `Actions of ${row.id}`;
Row actions by default.

#### Parameters

##### row

`object`

the row of the application

#### Returns

`string`
