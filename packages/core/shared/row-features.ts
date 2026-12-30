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

/** The class of the selection, which useRowSelection() connects. */
export type BroRowSelectionClass = new (ctx: BroContext, update: BroUpdater, body: {renderLiveStatus(): void}) => BroRowSelection;

/**
 * The connected optional features of the rows. The core knows only their types: useRowSelection() connects the code of the
 * selection, so the bundler of an application that does not call it drops it.
 */
let rowSelection: BroRowSelectionClass | null = null;

/** Connects the code of the selection of rows. */
export function setRowSelection(feature: BroRowSelectionClass): void {
  rowSelection = feature;
}

/** The code of the selection of rows; the console names the function that connects a missing one. */
export function getRowSelection(): BroRowSelectionClass | null {
  return rowSelection ?? reportMissing('rowSelection', 'RowSelection');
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
