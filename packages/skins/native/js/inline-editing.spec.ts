import {type BroActionDetail, type BroConfig, type BroInlineEditing, type BroInlineEditingTable, type BroRow, events, registerSkin, type TableBroHTMLElement, useInlineEditing} from '@table-bro/core';

import {afterEach, describe, expect, it, vi} from 'vitest';

import {nativeSkinConfig} from './table-bro.native';

// The contract of Inline Editing in the core with a module of the spec: the module itself is the paid package
interface Person extends BroRow {
  name: string;
}

const rows: Person[] = [{name: 'Ivan'}, {name: 'Boris'}];

/** A table, with the codes of its errors. */
function setup(conf: BroConfig<Person>, editor: boolean = true) {
  const el = <TableBroHTMLElement & HTMLElement>document.createElement('table-bro');
  const errors: string[] = [];

  el.addEventListener('bro-error', event => errors.push((<CustomEvent<{code: string}>>event).detail.code));
  document.body.append(el);
  el.configure<Person>({cols: [{title: 'Name', name: 'name', ...(editor ? {editor: {type: 'input'}} : {})}], rows, conf});

  return {el, errors};
}

/** A module that records its calls, connected for a skin of its own. */
function connect(skin: string) {
  const calls: string[] = [];
  const note = (name: string) => () => void calls.push(name);
  const tables: BroInlineEditingTable[] = [];

  registerSkin(skin, nativeSkinConfig);
  useInlineEditing(skin, {
    create(table) {
      tables.push(table);

      return <BroInlineEditing>{
        mounted: note('mounted'),
        changing: note('changing'),
        changed: note('changed'),
        rowsChanging: note('rowsChanging'),
        rowsLoading: note('rowsLoading'),
        rowsFound: () => false,
        rowsLoaded: note('rowsLoaded'),
        rowsReplacing: note('rowsReplacing'),
        updateRow: note('updateRow'),
        openRowDraft: note('openRowDraft'),
        addRow: note('addRow'),
        removeRow: note('removeRow'),
        removeRows: note('removeRows'),
        setRowState: note('setRowState'),
        rejectEdit: note('rejectEdit'),
        rejectRow: note('rejectRow')
      };
    }
  });

  return {calls, tables};
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('a table without the module of the editing', () => {
  it('shows the fail state and one error for a column with an editor, and for rowAdd', () => {
    registerSkin('no-editing', nativeSkinConfig);

    expect(setup({skin: 'no-editing'}).errors).toEqual(['inline-editing-missing']);
    expect(setup({skin: 'no-editing', rowAdd: {}}, false).errors).toEqual(['inline-editing-missing']);
  });

  it('renders without an editor, and a method of the editing reports the missing module', () => {
    const {el, errors} = setup({skin: 'no-editing'}, false);

    expect(errors).toEqual([]);
    expect(el.textContent).toContain('Boris');

    el.removeRow(rows[1]);
    expect(errors).toEqual(['inline-editing-missing']);
    expect(el.textContent).toContain('Boris');
  });
});

describe('a table with the module of the editing', () => {
  it('connects the module by the skin and calls it for the methods and the button of the toolbar', () => {
    const {calls, tables} = connect('with-editing');
    const {el, errors} = setup({skin: 'with-editing'});

    expect(errors).toEqual([]);
    expect(tables).toHaveLength(1);
    expect(calls).toContain('mounted');

    calls.length = 0;
    el.updateRow(rows[0], rows[1]);
    el.openRowDraft();
    el.addRow(rows[0]);
    el.setRowState(rows[0], 'loading');
    el.removeRow(rows[0]);
    el.removeRows(rows);
    el.rejectRow({name: 'Taken'});
    el.rejectEdit({col: {title: 'Name', name: 'name'}, changes: {name: 'Taken'}, row: rows[1], previousRow: rows[0]}, {name: 'Taken'});
    el.dispatchEvent(new CustomEvent<BroActionDetail>('bro-action', {detail: <BroActionDetail>{action: events.rowAddOpenEvent}}));

    // The table also announces that its rows change
    expect(calls.filter(call => /rows?$|rowState$|draft$|edit$/i.test(call))).toEqual(['updateRow', 'openRowDraft', 'addRow', 'setRowState', 'removeRow', 'removeRows', 'rejectRow', 'rejectEdit', 'openRowDraft']);
  });

  it('gives the module its rows, its cells and the changes of the rows, without a change of the objects of the application', () => {
    const {tables} = connect('table-of-editing');
    const {el} = setup({skin: 'table-of-editing'});
    const [table] = tables;
    const edited = {name: 'Pavel'};

    expect(table.idle()).toBe(true);
    expect(table.rows().map(({row}) => table.appObject(row))).toEqual(rows);
    expect(table.page()).toEqual({number: 1, start: 0, end: 5, total: rows.length});

    const [column] = table.columns.filter(({col}) => col.editor);
    const cell = table.cellOf(table.rows()[1].tr, column)!;

    expect(cell.textContent).toContain('Boris');
    expect(table.columnOf(cell)).toBe(column);

    table.update('test', {
      state: () => table.replaceRow(rows[1], edited),
      render: frame => table.renderReplacedRow(frame)
    });
    expect(el.textContent).toContain('Pavel');
    expect(rows[1].name).toBe('Boris');
  });
});
