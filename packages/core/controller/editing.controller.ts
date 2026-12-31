import {appObject}                                                                                                 from '../shared/app-objects';
import {type BroInlineEditing, type BroInlineEditingTable, getInlineEditing}                                       from '../shared/inline-editing';
import type {BroControllerContext}                                                                                 from '../types/context';
import {BroEditingCells}                                                                                           from '../view/features/editing/editing-cells.view';
import {endRefresh, insertRow, leaveRow, leavingRows, removeRow, replaceRow, rowNumberOf, rowsQuery, startRefresh} from './state';

/** What Inline Editing takes from the controller: the update, the render of the rows and the load intent of the server mode. */
export type BroEditingRender = Pick<BroInlineEditingTable, 'fillPage' | 'findRows' | 'reload' | 'renderReplacedRow' | 'renderRows' | 'renderStatus' | 'showPage' | 'update'>;

/**
 * Inline Editing of the table by the module that is connected for its skin, or null without one.
 * @param ctx - the context of the table
 * @param render - what the controller of the table gives
 * @phase input
 */
export function createInlineEditing(ctx: BroControllerContext, render: BroEditingRender): BroInlineEditing | null {
  return getInlineEditing(ctx.config.skin)?.create(createEditingTable(ctx, render)) ?? null;
}

/**
 * What the table of the context gives Inline Editing.
 * @param ctx - the context of the table
 * @param render - what the controller of the table gives
 * @phase input
 */
function createEditingTable(ctx: BroControllerContext, render: BroEditingRender): BroInlineEditingTable {
  const {columns, config, dom, host, model, motion, signal, state, styles, view} = ctx;
  const cells = new BroEditingCells(ctx);

  return {
    ...render,
    columns,
    config,
    dom,
    host,
    signal,
    styles: Object.freeze({
      rowHeight: styles.rowHeight,
      detailsDuration: styles.detailsDuration,
      detailsEasing: styles.detailsEasing
    }),

    idle: () => state.status === 'idle',
    rows: () => model.slots?.list ?? [],
    holds: row => {
      const {sourceRows} = state;

      return !config.server || (!!sourceRows && [row, ...sourceRows].every(({id}) => id !== undefined && id !== null));
    },

    page: () => {
      const {page, pageStart, pageEnd, total} = state.pagination;

      return {number: page, start: pageStart, end: pageEnd, total};
    },

    appObject,

    tableContainer: () => view.tableContainer.el,
    headerContainer: () => view.headerContainer.el,
    createTable: body => cells.createTable(body),
    createRow: () => cells.createRow(),
    createCell: (column, row) => cells.createCell(column, row),
    columnOf: cell => cells.columnOf(cell),
    cellOf: (tr, column) => cells.cellOf(tr, column),

    replaceToolbar: toolbar => view.toolbarContainer?.replace(toolbar),
    restoreToolbar: focus => view.toolbarContainer?.restore(focus),

    showToast: toast => view.regions.showToast(toast),

    bodyHeight: () => view.bodyContainer.height,
    moveBodyHeight: height => view.bodyContainer.setHeightFrom(height),
    animate: (key, params) => motion.animate(key, params),
    cancelAnimation: key => motion.cancel(key),

    replaceRow: (previousRow, row) => replaceRow(state, previousRow, row),
    insertRow: (row, page, place) => insertRow(ctx, row, page, place),
    rowNumberOf: (row, place) => rowNumberOf(ctx, row, place),
    indexOf: row => (state.sourceRows ?? []).findIndex(sourceRow => appObject(sourceRow) === row),
    query: () => rowsQuery(state),
    removeRow: row => removeRow(ctx, row),
    leaveRow: row => leaveRow(ctx, row),
    leavingRows: () => leavingRows(state),
    holdPages: count => state.heldRows = count,
    startRefresh: () => startRefresh(ctx),
    endRefresh: () => endRefresh(ctx)
  };
}
