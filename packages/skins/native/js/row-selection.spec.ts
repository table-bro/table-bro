import {type BroActionDetail, type BroConfig, type BroRow, prerenderTableBro, type TableBroHTMLElement} from '@table-bro/core';

import {afterEach, describe, expect, it} from 'vitest';

import {withRowSelection} from './table-bro.native';

withRowSelection();

interface Person extends BroRow {
  id?: number;
  name: string;
}

const names = ['Ivan', 'Boris', 'Pavel', 'Andrey', 'Sergey', 'Dmitry', 'Oleg'];
const people = (): Person[] => names.map((name, i) => ({id: i + 1, name}));

/** A table with the selection in the page, with the actions it sends. */
function selectionTable(rows: Person[], conf: Partial<BroConfig<Person>> = {}): {table: TableBroHTMLElement; actions: BroActionDetail<Person>[]} {
  const table = <TableBroHTMLElement>document.createElement('table-bro');
  const actions: BroActionDetail<Person>[] = [];

  table.addEventListener('bro-action', event => actions.push((<CustomEvent>event).detail));
  document.body.append(table);
  table.configure<Person>({
    cols: [{title: 'Name', name: 'name', sortKey: 'name'}],
    rows,
    conf: {
      skin: 'nv',
      toolbarTitle: 'People',
      rowSelection: true,
      components: {
        toolbarSelection: {
          buttons: selected => [{buttonTitle: 'Delete', eventType: 'delete'}, ...(selected.length === 1 ? [{buttonTitle: 'Rename', eventType: 'rename'}] : [])]
        }
      },
      ...conf
    }
  });

  return {table, actions};
}

const boxes = (table: Element) => Array.from(table.querySelectorAll<HTMLInputElement>('.bro-table .bro-row input[type="checkbox"]'));
const headerBox = (table: Element) => table.querySelector<HTMLInputElement>('.bro-header-row input[type="checkbox"]')!;
const link = (table: Element, text: string) => Array.from(table.querySelectorAll<HTMLElement>('bro-toolbar-main[selection] a')).find(a => a.textContent!.includes(text));
const title = (table: Element) => table.querySelector('bro-toolbar-main[selection] .bro-navbar-brand')?.textContent;
/** The rows in the data of an action. */
const rowsOf = (detail?: BroActionDetail<Person>): Person[] | undefined => (<{rows?: Person[]} | undefined>detail?.data)?.rows;
/** The names of the rows of the last event of the selection. */
const selected = (actions: BroActionDetail<Person>[]) => {
  const changes = actions.filter(({action}) => action === 'bro-selection-change');

  return rowsOf(changes.at(-1))?.map(({name}) => name);
};

afterEach(() => document.body.replaceChildren());

describe('the selection of rows', () => {
  it('selects a row by its checkbox, marks it, and tells the application its own rows', () => {
    const rows = people();
    const {table, actions} = selectionTable(rows);

    boxes(table)[1].click();

    const trs = table.querySelectorAll('.bro-table .bro-row');

    expect(trs[1].getAttribute('aria-selected')).toBe('true');
    expect(trs[0].getAttribute('aria-selected')).toBe('false');
    expect(rowsOf(actions.at(-1))![0]).toBe(rows[1]);

    boxes(table)[1].click();

    expect(selected(actions)).toEqual([]);
    expect(trs[1].getAttribute('aria-selected')).toBe('false');
  });

  it('selects the rows of the page by the checkbox of the header, from a partial selection too', () => {
    const {table, actions} = selectionTable(people());

    boxes(table)[0].click();
    expect([headerBox(table).checked, headerBox(table).indeterminate]).toEqual([false, true]);

    headerBox(table).click();
    expect(selected(actions)).toEqual(names.slice(0, 5));
    expect([headerBox(table).checked, headerBox(table).indeterminate]).toEqual([true, false]);

    headerBox(table).click();
    expect(selected(actions)).toEqual([]);
  });

  it('keeps the selection through a sort', () => {
    const {table, actions} = selectionTable(people());

    boxes(table)[0].click();
    table.querySelector<HTMLElement>('.bro-header-row [data-bro-column-key="name"] button, .bro-header-row [data-bro-column-key="name"] bro-sort-header')!.click();

    expect(selected(actions)).toEqual(['Ivan']);
    expect(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]').length).toBe(1);
    expect(table.querySelector('.bro-table .bro-row[aria-selected="true"]')!.textContent).toContain('Ivan');
  });

  it('drops the rows that new rows do not have, and keeps the others by their ids', () => {
    const {table, actions} = selectionTable(people());

    boxes(table)[0].click();
    boxes(table)[1].click();
    table.replaceRows(people().slice(1));

    expect(selected(actions)).toEqual(['Boris']);
    expect(title(table)).toBe('1 selected');
  });

  it('takes the selection of the application, by the ids of the rows or by their objects', () => {
    const {table, actions} = selectionTable(people());

    table.selectRows([{id: 2, name: 'Boris'}, {id: 6, name: 'Dmitry'}, {id: 99, name: 'Viktor'}]);
    expect(selected(actions)).toEqual(['Boris', 'Dmitry']);

    const rows = names.map(name => ({name}));

    table.selectRows([{id: 1}, rows[99]]);
    expect(selected(actions)).toEqual(['Ivan']);

    const byObject = selectionTable(rows);

    byObject.table.selectRows([rows[2], {name: 'Ivan'}]);
    expect(selected(byObject.actions)).toEqual(['Pavel']);
  });

  it('keeps the widths of the columns when the rows with the longest values leave and come back', () => {
    const rows = [{id: 1, name: 'A very long name of the first person'}, ...people().slice(1), ...names.map((name, i) => ({id: 10 + i, name}))];
    const {table} = selectionTable(rows);
    const widths = () => table.querySelector('style[data-bro-column-widths="tbody"]')!.textContent!.match(/width: [\d.]+px/g);
    const before = widths();

    table.replaceRows(rows.slice(5));
    expect(widths()).toEqual(before);

    table.replaceRows(rows);
    expect(widths()).toEqual(before);

    // The same rows with shorter values, as after an edit, and other rows give the columns their own widths
    table.replaceRows(rows.map(row => ({...row, name: 'Ivan'})));
    expect(widths()).not.toEqual(before);

    table.replaceRows(rows);
    table.replaceRows([{id: 100, name: 'Ivan'}]);
    expect(widths()).not.toEqual(before);
  });

  it('tells that a new configure() and a return to the page start without a selection', async () => {
    const {table, actions} = selectionTable(people());
    const conf = {skin: 'nv', rowSelection: true};

    table.selectRows([{id: 1}]);
    table.configure({cols: [{title: 'Name', name: 'name'}], rows: people(), conf});
    expect(title(table)).toBeUndefined();
    expect(selected(actions)).toEqual([]);

    table.selectRows([{id: 2}]);
    expect(selected(actions)).toEqual(['Boris']);
    table.remove();
    await Promise.resolve();
    document.body.append(table);
    expect(selected(actions)).toEqual([]);

    const {length} = actions;

    table.configure({cols: [{title: 'Name', name: 'name'}], rows: people(), conf});
    expect(actions.length).toBe(length);
  });

  it('tells nothing when the selection stays the same', () => {
    const {table, actions} = selectionTable(people());

    table.selectRows([]);
    table.selectRows([{id: 1}]);
    table.selectRows([{id: 1}]);

    expect(actions.filter(({action}) => action === 'bro-selection-change').length).toBe(1);
  });

  it('gives the server mode the rows of the other pages by their ids', () => {
    const {table, actions} = selectionTable(people().slice(0, 5), {server: true});

    boxes(table)[0].click();
    // The answer to a sort has other rows
    table.dispatchEvent(new CustomEvent('bro-action', {detail: {action: 'bro-filters-sort', data: {sortKey: 'name', sortDirection: 'desc'}}}));
    table.replaceRows(people().slice(2));

    expect(selected(actions)).toEqual(['Ivan']);
    expect(title(table)).toBe('1 selected');
  });

  describe('in the server mode', () => {
    const page = (number: number) => people().slice((number - 1) * 2, number * 2);
    const serverTable = () => {
      const result = selectionTable(page(1), {server: true, pageSize: 2});

      // The rows of two pages are loaded
      result.table.appendRows(page(2), {total: 7});
      result.table.selectRows([{id: 1}, {id: 4}]);

      return result;
    };

    it.each(['fail', 'loading'] as const)('keeps the selection through the state %s', state => {
      const {table, actions} = serverTable();

      table.setState(state);
      expect(title(table)).toBe('2 selected');
      expect(headerBox(table).disabled).toBe(true);

      table.replaceRows(people().slice(0, 4), {total: 7});
      expect(title(table)).toBe('2 selected');
      expect(boxes(table).slice(0, 2).map(({checked}) => checked)).toEqual([true, false]);
      expect(rowsOf(actions.at(-1))!.map(({id}) => id)).toEqual([1, 4]);
    });

    it('drops the rows that a refresh by the application does not have', () => {
      const {table, actions} = serverTable();

      table.replaceRows(page(1), {total: 7});
      expect(selected(actions)).toEqual(['Ivan']);

      table.replaceRows([], {total: 0});
      expect(selected(actions)).toEqual([]);
    });

    it('gives a row that stayed selected the object of its page once the page comes', () => {
      const {table, actions} = serverTable();
      const second = page(2);

      // The answer to a sort has the first page only
      table.dispatchEvent(new CustomEvent('bro-action', {detail: {action: 'bro-filters-sort', data: {sortKey: 'name', sortDirection: 'asc'}}}));
      table.replaceRows(page(1), {total: 7});
      expect(title(table)).toBe('2 selected');
      table.appendRows(second, {total: 7});

      expect(rowsOf(actions.filter(({action}) => action === 'bro-selection-change').at(-1))![1]).toBe(second[1]);
      expect(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]').length).toBe(2);
    });

    it('selects loaded rows only, by selectRows() and by the button Select all', () => {
      const {table, actions} = serverTable();

      table.selectRows([{id: 2}, {id: 7}]);
      expect(selected(actions)).toEqual(['Boris']);

      headerBox(table).click();
      expect(table.querySelector('.bro-toolbar-select-all')!.textContent!.trim()).toBe('Select all 4');
      table.querySelector<HTMLElement>('.bro-toolbar-select-all a')!.click();
      expect(new Set(selected(actions))).toEqual(new Set(names.slice(0, 4)));
    });
  });

  it('drops the selection of the local mode with its rows on a failure', () => {
    const {table, actions} = selectionTable(people());

    boxes(table)[0].click();
    table.setState('fail');

    expect(selected(actions)).toEqual([]);
  });

  it('has its column in the prerender, with a disabled checkbox until the rows come', () => {
    const table = <TableBroHTMLElement>document.createElement('table-bro');

    document.body.append(table);
    prerenderTableBro(table, {cols: [{title: 'Name', name: 'name'}], conf: {skin: 'nv', rowSelection: true}});
    expect(headerBox(table).disabled).toBe(true);

    table.configure({cols: [{title: 'Name', name: 'name'}], rows: people(), conf: {skin: 'nv', rowSelection: true}});
    expect(headerBox(table).disabled).toBe(false);
    expect(boxes(table).length).toBeGreaterThan(0);
  });

  it('has no column without rowSelection', () => {
    const {table} = selectionTable(people(), {rowSelection: false});

    expect(table.querySelector('bro-checkbox')).toBeNull();
    expect(table.querySelector('[aria-selected]')).toBeNull();
  });
});

describe('the toolbar of the selection', () => {
  it('takes the place of the toolbar while rows are selected, and its close button clears the selection', () => {
    const {table, actions} = selectionTable(people());
    const main = table.querySelector<HTMLElement>('bro-toolbar-main')!;

    boxes(table)[0].click();
    expect(title(table)).toBe('1 selected');
    expect(main.style.display).toBe('none');
    expect(table.querySelector('bro-toolbar-main[selection] .bro-toolbar-button-search')).toBeNull();

    table.querySelector<HTMLElement>('.bro-toolbar-selection-close a')!.focus();
    table.querySelector<HTMLElement>('.bro-toolbar-selection-close a')!.click();

    expect(selected(actions)).toEqual([]);
    // The button of the skin sends no action of its own to the application
    expect(actions.map(({action}) => action)).not.toContain('action');
    expect(title(table)).toBeUndefined();
    expect(main.style.display).toBe('');
    // The focus does not fall out of the table
    expect(document.activeElement).toBe(headerBox(table));
  });

  it('gives the action of its button the selected rows, and its buttons follow the rows', () => {
    const rows = people();
    const {table, actions} = selectionTable(rows);

    boxes(table)[0].click();
    expect(link(table, 'Rename')).toBeDefined();

    boxes(table)[2].click();
    expect(link(table, 'Rename')).toBeUndefined();

    link(table, 'Delete')!.click();

    const action = actions.at(-1)!;

    expect(action.action).toBe('delete');
    expect(rowsOf(action)).toEqual([rows[0], rows[2]]);
    expect(rowsOf(action)![0]).toBe(rows[0]);
  });

  it('offers the rows of all the pages while rows are selected, and selects them all', () => {
    const {table, actions} = selectionTable(people());
    const offer = () => table.querySelector<HTMLElement>('.bro-toolbar-select-all')!;

    boxes(table)[0].click();
    expect(offer().hidden).toBe(false);
    expect(offer().textContent!.trim()).toBe('Select all 7');

    offer().querySelector('a')!.focus();
    offer().querySelector('a')!.click();

    expect(selected(actions)).toEqual(names);
    expect(title(table)).toBe('7 selected');
    // The button of the skin sends no action of its own to the application, and it keeps its place and the focus
    expect(actions.map(({action}) => action)).not.toContain('action');
    expect(offer().contains(document.activeElement)).toBe(true);

    // Another page keeps the button, whether its rows are selected or not
    boxes(table)[0].click();
    Array.from(table.querySelectorAll<HTMLElement>('bro-paginator a')).find(link => link.textContent!.includes('Next'))!.click();
    expect(title(table)).toBe('6 selected');
    expect(offer().hidden).toBe(false);
  });

  it('has no native tooltip of its title over the toolbar of the selection', () => {
    const {table} = selectionTable(people());

    boxes(table)[0].click();
    expect(table.querySelector('bro-toolbar-main[selection]')!.closest('[title]')).toBeNull();
  });

  it('clears the selection by Escape in a checkbox', () => {
    const {table, actions} = selectionTable(people());

    boxes(table)[0].click();
    boxes(table)[0].dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));

    expect(selected(actions)).toEqual([]);
  });

  it('works without a toolbar', () => {
    const {table, actions} = selectionTable(people(), {toolbar: false});

    boxes(table)[0].click();

    expect(selected(actions)).toEqual(['Ivan']);
  });

  it('takes the place of the toast of a previous action', () => {
    const {table} = selectionTable(people());

    table.showToast({text: 'Deleted', action: {buttonTitle: 'Undo', eventType: 'restore'}});
    boxes(table)[0].click();

    expect(table.querySelector('.bro-toast')).toBeNull();
  });

  it('leaves the checkbox of a prerendered table alone until the table renders', () => {
    const prerendered = document.createElement('div');

    prerendered.innerHTML = '<table-bro data-bro-prerender=""><bro-checkbox label="Select all rows on the page" checked="false" disabled="true"></bro-checkbox></table-bro>';

    const checkbox = <HTMLElement & {connectedCallback(): void}>prerendered.querySelector('bro-checkbox')!;

    // The element has no config yet
    expect(() => checkbox.connectedCallback()).not.toThrow();
    expect(checkbox.childElementCount).toBe(0);
  });
});
