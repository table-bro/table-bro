// The names of the production build: the same as the names of the development build, so that the styles of an
// application work with both builds. A build from the sources may shorten them here.
export const enum selectors {
  toolbarContainer = 'bro-table-toolbar_container',
  toolbarShadow = 'bro-table-toolbar_shadow',
  toolbarContentSearch = 'bro-toolbar_content-search',

  headerContainer = 'bro-table-header_container',
  headerShadow = 'bro-table-header_shadow',
  header = 'bro-table-header',

  tableAux = 'bro-table-aux',
  tableProgress = 'bro-table-progress',
  tableShadows = 'bro-table-shadows',

  paginatorContainer = 'bro-paginator-container',
  paginatorShadow = 'bro-paginator-shadow',

  // Details
  detailsTr = 'bro-details_tr',

  // State
  state = 'bro-state',
  stateContainer = 'bro-state-container',
  stateContainerAlt = 'bro-state-container_alt',

  // Components
  tableCellTextEllipsisContainer = 'bro-cell_text-ellipsis-container',
  tableCellTextEllipsis = 'bro-cell_text-ellipsis',

  /** The last column with the buttons of the details, at the right edge of the table. */
  detailsColumn = 'bro-cell-details-button',
  /** The button More of a row, which opens its context menu. */
  rowContextMenuButton = 'bro-row-context-menu-button'
}
