import type {BroContext} from '../types/context';
import type {BroRow}     from '../types/table-bro';
import type {BroUpdater} from './frame';

/** The selection of rows as the controller of the table calls it; BroSelectionController implements and describes it. */
export interface BroRowSelection {
  /** A checkbox changed, of a row or of the header. */
  onToggle(target: EventTarget | null): void;
  /** The button Select all of the toolbar of the selection. */
  onSelectAll(): void;
  /** The rows of selectRows() in place of the selection. */
  onSelectRows(rows: BroRow[]): void;
  /** Renders the checkboxes, the selected rows and the toolbar by the state. */
  renderSelection(): void;
  /** Sends bro-selection-change with the selected rows. */
  dispatchChange(): void;
}

/** The context menu of the rows as the controller of the table calls it; BroRowContextMenuController implements and describes it. */
export interface BroRowContextMenu {
  /** Shows or hides the menu by the state. */
  renderMenu(): void;
  /** Whether the focus is on a button More, before a render takes it away. */
  buttonFocused(): boolean;
  /** Gives the lost focus of a button More back to the table. */
  renderFocus(): void;
}

/** The class of the selection, which useRowSelection() connects. */
export type BroRowSelectionClass = new (ctx: BroContext, update: BroUpdater, body: {renderLiveStatus(): void}) => BroRowSelection;
/** The class of the context menu, which useRowContextMenu() connects; select selects the row of a right click, null without rowSelection. */
export type BroRowContextMenuClass = new (ctx: BroContext, update: BroUpdater, select: ((row: BroRow) => void) | null) => BroRowContextMenu;

/**
 * The connected optional features of the rows. The core knows only their types: useRowSelection() and useRowContextMenu()
 * connect their code, so the bundler of an application that calls neither drops it.
 */
let rowSelection: BroRowSelectionClass | null = null;
let rowContextMenu: BroRowContextMenuClass | null = null;

/** Connects the code of the selection of rows. */
export function setRowSelection(feature: BroRowSelectionClass): void {
  rowSelection = feature;
}

/** Connects the code of the context menu of the rows. */
export function setRowContextMenu(feature: BroRowContextMenuClass): void {
  rowContextMenu = feature;
}

/** The code of the selection of rows; the console names the function that connects a missing one. */
export function getRowSelection(): BroRowSelectionClass | null {
  return rowSelection ?? reportMissing('rowSelection', 'RowSelection');
}

/** The code of the context menu of the rows; the console names the function that connects a missing one. */
export function getRowContextMenu(): BroRowContextMenuClass | null {
  return rowContextMenu ?? reportMissing('rowContextMenu', 'RowContextMenu');
}

/** The skin has no element of a feature, as one made before it: the console names the component of its config. */
export function reportMissingElement(skin: string, option: string, component: string): null {
  console.error(`Table, Bro: the skin "${skin}" has no element for ${option}: components.${component} of its config names it`);

  return null;
}

function reportMissing(option: string, feature: string): null {
  console.error(`Table, Bro: ${option} needs with${feature}() of the skin: call it after the import of the skin, or give it to provideTableBroMatSkin(). A skin of your own calls use${feature}() of @table-bro/core`);

  return null;
}
