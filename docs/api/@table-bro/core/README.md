# @table-bro/core

## Element

- [BroAppendRowsOptions](interfaces/BroAppendRowsOptions.md)
- [BroConfigureOptions](interfaces/BroConfigureOptions.md)
- [BroReplaceRowsOptions](interfaces/BroReplaceRowsOptions.md)
- [BroToast](interfaces/BroToast.md)
- [TableBroHTMLElement](interfaces/TableBroHTMLElement.md)
- [TableBroHTMLElementEventMap](interfaces/TableBroHTMLElementEventMap.md)
- [BroEmptyState](type-aliases/BroEmptyState.md)
- [BroRowState](type-aliases/BroRowState.md)
- [BroTableState](type-aliases/BroTableState.md)

## Configuration

- [BroCellEditorTexts](interfaces/BroCellEditorTexts.md)
- [BroCheckboxTexts](interfaces/BroCheckboxTexts.md)
- [BroConfig](interfaces/BroConfig.md)
- [BroConfigCSS](interfaces/BroConfigCSS.md)
- [BroCoreTexts](interfaces/BroCoreTexts.md)
- [BroFilterDrawerTexts](interfaces/BroFilterDrawerTexts.md)
- [BroFlatTexts](interfaces/BroFlatTexts.md)
- [BroPaginatorTexts](interfaces/BroPaginatorTexts.md)
- [BroProgressBarTexts](interfaces/BroProgressBarTexts.md)
- [BroResolvedConfig](interfaces/BroResolvedConfig.md)
- [BroResolvedTexts](interfaces/BroResolvedTexts.md)
- [BroRowContextMenuConfig](interfaces/BroRowContextMenuConfig.md)
- [BroRowContextMenuTarget](interfaces/BroRowContextMenuTarget.md)
- [BroRowContextMenuTexts](interfaces/BroRowContextMenuTexts.md)
- [BroStates](interfaces/BroStates.md)
- [BroTextGroupTexts](interfaces/BroTextGroupTexts.md)
- [BroTexts](interfaces/BroTexts.md)
- [BroToolbarMainTexts](interfaces/BroToolbarMainTexts.md)
- [BroToolbarSearchTexts](interfaces/BroToolbarSearchTexts.md)
- [BroToolbarSelectionTexts](interfaces/BroToolbarSelectionTexts.md)
- [BroDeepPartial](type-aliases/BroDeepPartial.md)
- [BroFiltersTransform](type-aliases/BroFiltersTransform.md)
- [BroMenuOption](type-aliases/BroMenuOption.md)
- [BroStateTexts](type-aliases/BroStateTexts.md)
- [BroTextGroupName](type-aliases/BroTextGroupName.md)
- [BroTextGroups](type-aliases/BroTextGroups.md)
- [BroTextsConfig](type-aliases/BroTextsConfig.md)
- [BroTheme](type-aliases/BroTheme.md)
- [BroUserTheme](type-aliases/BroUserTheme.md)
- [resolveTexts](functions/resolveTexts.md)

## Columns and cells

- [BroCellElement](interfaces/BroCellElement.md)
- [BroCol](interfaces/BroCol.md)
- [BroColSort](interfaces/BroColSort.md)
- [BroConfiguredElement](interfaces/BroConfiguredElement.md)
- [BroCustomElementConfig](interfaces/BroCustomElementConfig.md)
- [BroRowDetailsElement](interfaces/BroRowDetailsElement.md)
- [BroColDataType](type-aliases/BroColDataType.md)
- [BroCustomElementValueFn](type-aliases/BroCustomElementValueFn.md)

## Rows and query

- [BroFilterCondition](interfaces/BroFilterCondition.md)
- [BroPageChange](interfaces/BroPageChange.md)
- [BroQuery](interfaces/BroQuery.md)
- [BroRow](interfaces/BroRow.md)
- [BroSortSpec](interfaces/BroSortSpec.md)
- [BroAdvancedFilterGroup](type-aliases/BroAdvancedFilterGroup.md)
- [BroFilters](type-aliases/BroFilters.md)
- [BroFilterValue](type-aliases/BroFilterValue.md)
- [BroSortDirection](type-aliases/BroSortDirection.md)
- [matchesFilterCondition](functions/matchesFilterCondition.md)

## Events

- [events](namespaces/events/README.md)
- [BroActionDataMap](interfaces/BroActionDataMap.md)
- [BroCellActionData](interfaces/BroCellActionData.md)
- [BroErrorDetail](interfaces/BroErrorDetail.md)
- [BroRowsActionData](interfaces/BroRowsActionData.md)
- [BroActionDetail](type-aliases/BroActionDetail.md)
- [BroErrorCode](type-aliases/BroErrorCode.md)
- [BroTableAction](type-aliases/BroTableAction.md)
- [dispatchAction](functions/dispatchAction.md)

## Skins

- [BroButton](interfaces/BroButton.md)
- [BroCheckbox](interfaces/BroCheckbox.md)
- [BroDropdown](interfaces/BroDropdown.md)
- [BroPaginatorElement](interfaces/BroPaginatorElement.md)
- [BroPaginatorPageEvent](interfaces/BroPaginatorPageEvent.md)
- [BroProgressBar](interfaces/BroProgressBar.md)
- [BroRowContextMenuElement](interfaces/BroRowContextMenuElement.md)
- [BroSkinComponents](interfaces/BroSkinComponents.md)
- [BroSkinConfig](interfaces/BroSkinConfig.md)
- [BroSortHeader](interfaces/BroSortHeader.md)
- [BroTextEllipsis](interfaces/BroTextEllipsis.md)
- [BroToolbarElement](interfaces/BroToolbarElement.md)
- [BroToolbarMain](interfaces/BroToolbarMain.md)
- [BroToolbarSelectionAttributes](interfaces/BroToolbarSelectionAttributes.md)
- [BroDropdownOption](type-aliases/BroDropdownOption.md)
- [BroProgressMode](type-aliases/BroProgressMode.md)
- [BroSkin](type-aliases/BroSkin.md)
- [broCellSelectors](variables/broCellSelectors.md)
- [broVisuallyHidden](variables/broVisuallyHidden.md)
- [getSkin](functions/getSkin.md)
- [registerSkin](functions/registerSkin.md)

## Rendering helpers

- [BroDom](classes/BroDom.md)
- [BroHTML](classes/BroHTML.md)
- [BroMotion](classes/BroMotion.md)
- [BroView](interfaces/BroView.md)
- [BroHTMLElement](variables/BroHTMLElement.md)
- [fitCellItems](functions/fitCellItems.md)
- [isPrerendered](functions/isPrerendered.md)
- [prerenderTableBro](functions/prerenderTableBro.md)
- [useInlineEditing](functions/useInlineEditing.md)
- [useIslandDetails](functions/useIslandDetails.md)
- [useRowContextMenu](functions/useRowContextMenu.md)
- [useRowSelection](functions/useRowSelection.md)

## Filter drawer

- [BroFilterDrawerHTMLElement](interfaces/BroFilterDrawerHTMLElement.md)
- [BroFilterDrawerHTMLElementEventMap](interfaces/BroFilterDrawerHTMLElementEventMap.md)
- [defineTableBroFilterDrawerContainer](functions/defineTableBroFilterDrawerContainer.md)
- [registerFilterDrawerProperties](functions/registerFilterDrawerProperties.md)

## Editing

- [BroAddRowOptions](interfaces/BroAddRowOptions.md)
- [BroCellForm](interfaces/BroCellForm.md)
- [BroCellFormElement](interfaces/BroCellFormElement.md)
- [BroCustomPlaceholder](interfaces/BroCustomPlaceholder.md)
- [BroEditor](interfaces/BroEditor.md)
- [BroEditorChecks](interfaces/BroEditorChecks.md)
- [BroEditorOption](interfaces/BroEditorOption.md)
- [BroInputEditor](interfaces/BroInputEditor.md)
- [BroRemoveRowOptions](interfaces/BroRemoveRowOptions.md)
- [BroRowAddConfig](interfaces/BroRowAddConfig.md)
- [BroRowAddData](interfaces/BroRowAddData.md)
- [BroRowAddUndoData](interfaces/BroRowAddUndoData.md)
- [BroRowEditData](interfaces/BroRowEditData.md)
- [BroRowRemoveUndoData](interfaces/BroRowRemoveUndoData.md)
- [BroSelectEditor](interfaces/BroSelectEditor.md)
- [BroTagsEditor](interfaces/BroTagsEditor.md)
- [BroTextPlaceholder](interfaces/BroTextPlaceholder.md)
- [BroCellEditor](type-aliases/BroCellEditor.md)
- [BroDialogArea](type-aliases/BroDialogArea.md)
- [BroPlaceholder](type-aliases/BroPlaceholder.md)
- [BroRowsQuery](type-aliases/BroRowsQuery.md)

## Interfaces

- [BroEditingColumn](interfaces/BroEditingColumn.md)
- [BroEditingRow](interfaces/BroEditingRow.md)
- [BroEditingToast](interfaces/BroEditingToast.md)
- [BroFrame](interfaces/BroFrame.md)
- [BroInlineEditing](interfaces/BroInlineEditing.md)
- [BroInlineEditingModule](interfaces/BroInlineEditingModule.md)
- [BroInlineEditingTable](interfaces/BroInlineEditingTable.md)
- [BroRowPlace](interfaces/BroRowPlace.md)
- [BroUpdate](interfaces/BroUpdate.md)

## Type Aliases

- [BroUpdater](type-aliases/BroUpdater.md)
