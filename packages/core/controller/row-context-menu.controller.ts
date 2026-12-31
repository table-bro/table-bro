import type {BroRowSlot}                                               from '../model/row-slots';
import {appObject}                                                     from '../shared/app-objects';
import type {BroUpdater}                                               from '../shared/frame';
import {dispatchAction}                                                from '../shared/interaction';
import {type BroRowContextMenu, setRowContextMenu}                     from '../shared/row-features';
import {selectors}                                                     from '../shared/shared-selectors';
import type {BroContext}                                               from '../types/context';
import type {BroCol, BroMenuOption, BroRow, BroRowContextMenuConfig}   from '../types/table-bro';
import {type BroMenuAnchor, type BroMenuTarget, BroRowContextMenuView} from '../view/features/row-context-menu/row-context-menu.view';

/** The name of the change in the debug line. */
const reason = 'rowContextMenu';

/**
 * Connects the context menu of the rows: tables with rowContextMenu that render afterwards have it. withRowContextMenu()
 * of a skin calls it, and so does a skin of your own with its menu. An application without the call does not carry its code.
 * @group Rendering helpers
 * @since 1.4.0
 * @phase input
 */
export function useRowContextMenu(): void {
  setRowContextMenu(BroRowContextMenuController);
}

/**
 * The context menu of the rows: a right click on a row and its button More open the same menu of the application. Its
 * action is for all the selected rows when the row is one of them, else for the row alone. In a table with rowSelection a
 * right click on a row out of the selection selects this row in place of it, as a file manager does,
 * unless selectOnRightClick is false.
 */
export class BroRowContextMenuController implements BroRowContextMenu {
  private readonly menu: BroRowContextMenuView;

  /** The row and the column of the open menu. */
  private opened: {slot: BroRowSlot; col: BroCol} | null = null;

  /**
   * @param ctx - the context of the table
   * @param update - runs an update of the controller
   * @param select - selects a row in place of the selection; null for a table without rowSelection
   */
  constructor(private readonly ctx: BroContext, private readonly update: BroUpdater, private readonly select: ((row: BroRow) => void) | null) {
    this.menu = new BroRowContextMenuView(ctx, (target, anchor) => this.onOpen(target, anchor), value => this.onClose(value));
  }

  /**
   * The user asks for the menu of a row, by a right click or by its button.
   * @param target - the element of the row, and the key of its column
   * @param anchor - the place of the menu
   * @returns whether the menu opened: the row of a state, the details of a row and a row without items have none
   * @phase input
   */
  private onOpen({element, columnKey}: BroMenuTarget, anchor: BroMenuAnchor): boolean {
    const {columns, config, model} = this.ctx;
    const slot = model.slots?.of(element);

    // The slot is of the details of the row too, which belong to the application
    if (!slot?.tr.contains(element)) {
      return false;
    }

    const col = appObject((columns.find(({key}) => key === columnKey) ?? columns[columns.length - 1]).col);
    const row = appObject(slot.row);
    const {options, selectOnRightClick = true} = <BroRowContextMenuConfig>config.rowContextMenu;
    // A function that returns nothing for a row gives it no menu
    const items: BroMenuOption[] | undefined = (typeof options === 'function') ? options({row, col, rows: this.actionRows(slot)}) : options;

    if (!items?.some(({divider, header}) => !divider && header === undefined)) {
      return false;
    }

    if (selectOnRightClick && !element.closest(`.${selectors.rowContextMenuButton}`) && !this.ctx.state.selection.has(slot.key)) {
      this.select?.(row);
    }

    this.opened = {slot, col};

    this.update(reason, {
      render: () => this.menu.show(items, config.texts.rowContextMenu.label(row), anchor)
    });

    return true;
  }

  /**
   * The user chose an item of the menu, or closed it.
   * @param value - the value of the item, or null
   * @phase input
   */
  private onClose(value: string | null): void {
    const opened = this.opened;

    if (!opened) {
      return;
    }

    this.opened = null;

    this.update(reason, {
      render: () => this.hide(),
      events: () => {
        if (value !== null) {
          const {slot, col} = opened;

          dispatchAction(this.ctx.host, value, {col, row: appObject(slot.row), rows: this.actionRows(slot)});
        }
      }
    });
  }

  /**
   * The menu closes without an action when its row leaves the table or the page, as after a sort, a search or a deletion.
   * @phase render
   */
  renderMenu(): void {
    if (!this.opened) {
      return;
    }

    const {slot} = this.opened;
    const {pageStart, pageEnd} = this.ctx.state.pagination;

    if (!slot.displayed || slot.number <= pageStart || slot.number > pageEnd) {
      this.opened = null;
      this.hide();
    }
  }

  /**
   * Whether the focus is on a button More, before an update.
   * @phase render
   */
  buttonFocused(): boolean {
    return this.menu.buttonFocused();
  }

  /**
   * The focus of a button More that left with its row stays in the table.
   * @phase render
   */
  renderFocus(): void {
    if (this.menu.focusLost()) {
      this.takeFocus();
    }
  }

  /**
   * Hides the menu; the focus goes back to where it was, or stays in the table when that element is gone.
   * @phase render
   */
  private hide(): void {
    if (this.menu.hide()) {
      this.takeFocus();
    }
  }

  /**
   * The checkbox of the header takes the focus, else the table.
   * @phase render
   */
  private takeFocus(): void {
    const {tableContainer, thead} = this.ctx.view;

    tableContainer.takeFocus(() => thead.focusSelection());
  }

  /**
   * The rows of the application that an action of the menu is for.
   * @phase state
   */
  private actionRows(slot: BroRowSlot): BroRow[] {
    const {selection} = this.ctx.state;

    return (selection.has(slot.key) ? [...selection.values()] : [slot.row]).map(appObject);
  }
}
