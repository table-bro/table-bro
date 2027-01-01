# Interface: BroResolvedTexts

The texts of a table as the core and the skins read them, all of them set: the flat texts of BroTexts, and the texts
since 1.4.0 in their groups alone. A new text goes into its group, never into BroTexts.

## Since

1.4.0

## Extends

- [`BroTexts`](BroTexts.md).`Pick`\<[`BroTextGroupTexts`](BroTextGroupTexts.md), `"cellEditor"` \| `"checkbox"` \| `"rowContextMenu"` \| `"toolbarSelection"`\>

## Properties

### back

> **back**: `string`

The name of the back button of the search line.

#### Inherited from

[`BroTexts`](BroTexts.md).[`back`](BroTexts.md#back)

***

### buttonRole

> **buttonRole**: `string`

The word after the titles of the buttons of the toolbar of the skins bs and nv, as visually hidden text: their role.
Their links, as Filters or Read more, get a descriptive text for search engines, Filters button. A screen reader
hears the role button of the link and not the word. An empty word adds no text.

#### Inherited from

[`BroTexts`](BroTexts.md).[`buttonRole`](BroTexts.md#buttonrole)

***

### cellEditor

> **cellEditor**: [`BroCellEditorTexts`](BroCellEditorTexts.md)

The editing of the cells and the adding of rows.

#### Since

1.4.0

#### Inherited from

[`BroTextGroupTexts`](BroTextGroupTexts.md).[`cellEditor`](BroTextGroupTexts.md#celleditor)

***

### checkbox

> **checkbox**: [`BroCheckboxTexts`](BroCheckboxTexts.md)

The checkboxes of the selection.

#### Since

1.4.0

#### Inherited from

[`BroTextGroupTexts`](BroTextGroupTexts.md).[`checkbox`](BroTextGroupTexts.md#checkbox)

***

### clear

> **clear**: `string`

The name of the clear button of the search line.

#### Inherited from

[`BroTexts`](BroTexts.md).[`clear`](BroTexts.md#clear)

***

### close

> **close**: `string`

The name of the close button of the filter drawer.

#### Inherited from

[`BroTexts`](BroTexts.md).[`close`](BroTexts.md#close)

***

### detailsLoading

> **detailsLoading**: `string`

What screen readers say when row details load from the server.

#### Inherited from

[`BroTexts`](BroTexts.md).[`detailsLoading`](BroTexts.md#detailsloading)

***

### filters

> **filters**: `string`

The title of the filter drawer.

#### Inherited from

[`BroTexts`](BroTexts.md).[`filters`](BroTexts.md#filters)

***

### first

> **first**: `string`

The word of the first page button of the paginator of the vanilla skins.

#### Inherited from

[`BroTexts`](BroTexts.md).[`first`](BroTexts.md#first)

***

### firstPage

> **firstPage**: `string`

The name of the first page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`firstPage`](BroTexts.md#firstpage)

***

### itemsPerPage

> **itemsPerPage**: `string`

The label of the page sizes of the paginator.

#### Inherited from

[`BroTexts`](BroTexts.md).[`itemsPerPage`](BroTexts.md#itemsperpage)

***

### last

> **last**: `string`

The word of the last page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`last`](BroTexts.md#last)

***

### lastPage

> **lastPage**: `string`

The name of the last page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`lastPage`](BroTexts.md#lastpage)

***

### loadingProgress

> **loadingProgress**: `string`

The name of the progress bar of the skins mui, suid, m3-svelte, vuetify, bs and nv.

#### Inherited from

[`BroTexts`](BroTexts.md).[`loadingProgress`](BroTexts.md#loadingprogress)

***

### menuItemRole

> **menuItemRole**: `string`

The words after the titles of the items of the menu of the toolbar of the skin bs, as visually hidden text: their
role. Their links, as Print or Learn more, get a descriptive text for screen readers and search engines, Print menu
item. An empty string adds no text.

#### Inherited from

[`BroTexts`](BroTexts.md).[`menuItemRole`](BroTexts.md#menuitemrole)

***

### menuRole

> **menuRole**: `string`

The word after the title of the menu of the toolbar of the skin bs, as visually hidden text: its role. The link of
the menu, as More, gets a descriptive text for screen readers and search engines, More menu. An empty word adds no
text.

#### Inherited from

[`BroTexts`](BroTexts.md).[`menuRole`](BroTexts.md#menurole)

***

### next

> **next**: `string`

The word of the next page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`next`](BroTexts.md#next)

***

### nextPage

> **nextPage**: `string`

The name of the next page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`nextPage`](BroTexts.md#nextpage)

***

### noItems

> **noItems**: `string`

A cell of tags without items.

#### Inherited from

[`BroTexts`](BroTexts.md).[`noItems`](BroTexts.md#noitems)

***

### pageNavigation

> **pageNavigation**: `string`

The name of the navigation of the paginator of the vanilla skins.

#### Inherited from

[`BroTexts`](BroTexts.md).[`pageNavigation`](BroTexts.md#pagenavigation)

***

### pagination

> **pagination**: `string`

The name of the paginator, the group of its controls.

#### Inherited from

[`BroTexts`](BroTexts.md).[`pagination`](BroTexts.md#pagination)

***

### previous

> **previous**: `string`

The word of the previous page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`previous`](BroTexts.md#previous)

***

### previousPage

> **previousPage**: `string`

The name of the previous page button.

#### Inherited from

[`BroTexts`](BroTexts.md).[`previousPage`](BroTexts.md#previouspage)

***

### rangeLabel

> **rangeLabel**: (`page`, `pageSize`, `length`) => `string`

The range of the rows of a page, as 1 – 5 of 20, by the index of the page: as getRangeLabel of MatPaginatorIntl.

#### Parameters

##### page

`number`

##### pageSize

`number`

##### length

`number`

#### Returns

`string`

#### Inherited from

[`BroTexts`](BroTexts.md).[`rangeLabel`](BroTexts.md#rangelabel)

***

### rowContextMenu

> **rowContextMenu**: [`BroRowContextMenuTexts`](BroRowContextMenuTexts.md)

The context menu of a row.

#### Since

1.4.0

#### Inherited from

[`BroTextGroupTexts`](BroTextGroupTexts.md).[`rowContextMenu`](BroTextGroupTexts.md#rowcontextmenu)

***

### rowCounter

> **rowCounter**: `string`

The title of the column of the row numbers.

#### Inherited from

[`BroTexts`](BroTexts.md).[`rowCounter`](BroTexts.md#rowcounter)

***

### rowCounterName

> **rowCounterName**: `string`

The name of the column of the row numbers for screen readers, whose short title they would read as a word.

#### Inherited from

[`BroTexts`](BroTexts.md).[`rowCounterName`](BroTexts.md#rowcountername)

***

### search

> **search**: `string`

The search button of the toolbar.

#### Inherited from

[`BroTexts`](BroTexts.md).[`search`](BroTexts.md#search)

***

### searchField

> **searchField**: `string`

The placeholder and the name of the field of the search line.

#### Inherited from

[`BroTexts`](BroTexts.md).[`searchField`](BroTexts.md#searchfield)

***

### searchRole

> **searchRole**: (`title`) => `string`

The words after the title of the search of the toolbar of the skins bs and nv, as visually hidden text, by the title
of the toolbar: what it searches. Its link, as Search, gets a descriptive text for screen readers and search engines,
Search for Orders, or Search for rows without a title. An empty string that it returns adds no text.

#### Parameters

##### title

`string`

#### Returns

`string`

#### Inherited from

[`BroTexts`](BroTexts.md).[`searchRole`](BroTexts.md#searchrole)

***

### state

> **state**: `Pick`\<[`BroStateTexts`](../type-aliases/BroStateTexts.md), `"retry"`\>

The button Retry; the messages of the states are in states.

***

### states

> **states**: `Partial`\<`Record`\<keyof [`BroStates`](BroStates.md), `string`\>\>

The messages of the states; a state without one takes the message of the skin.

#### Inherited from

[`BroTexts`](BroTexts.md).[`states`](BroTexts.md#states)

***

### toolbarSelection

> **toolbarSelection**: [`BroToolbarSelectionTexts`](BroToolbarSelectionTexts.md)

The toolbar of the selection.

#### Since

1.4.0

#### Inherited from

[`BroTextGroupTexts`](BroTextGroupTexts.md).[`toolbarSelection`](BroTextGroupTexts.md#toolbarselection)
