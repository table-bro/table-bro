import {classAttr}             from '../../../shared/html';
import type {BroEditingColumn} from '../../../shared/inline-editing';
import {selectors}             from '../../../table-bro-selectors';
import type {BroContext}       from '../../../types/context';
import type {BroRow}           from '../../../types/table-bro';
import {BroTable}              from '../../dom/table-container/table-body-container/scrolling-container/table/table.view';
import {BroTd}                 from '../../dom/table-container/table-body-container/scrolling-container/table/tbody/tr/td/td.view';

/** The tables, the rows and the cells that Inline Editing shows beside the ones of the body, with the classes and the widths of the body. */
export class BroEditingCells {
  constructor(protected readonly ctx: BroContext) {
  }

  /**
   * An empty table, whose cells take the widths of the columns.
   * @param body - with the class of the body table too, for rows of the body
   */
  createTable(body: boolean): {table: HTMLElement; tbody: HTMLElement} {
    const {config, dom, layout} = this.ctx;
    const table = dom.createFromHTML(BroTable.template(config, false, body ? {className: layout.bodyClassName} : {}));

    table.append(dom.createTemplate(`<tbody ${classAttr(config.css.table?.tbody?.className)} role="rowgroup"></tbody>`).content);

    return {table, tbody: <HTMLElement>table.firstElementChild};
  }

  createRow(): HTMLElement {
    const {config, dom} = this.ctx;
    const {tbody} = this.createTable(false);

    tbody.append(dom.createTemplate(`<tr ${classAttr(config.css.table?.tbody?.tr?.className)} role="row"></tr>`).content);

    return <HTMLElement>tbody.firstElementChild;
  }

  /** The checkbox of the selection and the button of the context menu belong to the rows of the table: their columns have empty cells here. */
  createCell({col, key}: BroEditingColumn, row: BroRow): HTMLElement {
    const service = col.name === selectors.rowSelection || col.name === selectors.rowContextMenu;

    return new BroTd(this.ctx, service ? {...col, name: undefined, component: undefined} : col, row, this.ctx.columns.find(column => column.key === key)).render();
  }

  columnOf(cell: Element): BroEditingColumn | undefined {
    const key = cell.getAttribute(selectors.columnKeyAttribute);

    return this.ctx.columns.find(column => column.key === key);
  }

  cellOf(tr: Element, {key}: BroEditingColumn): HTMLElement | null {
    return tr.querySelector<HTMLElement>(`:scope > td[${selectors.columnKeyAttribute}="${CSS.escape(key)}"]`);
  }
}
