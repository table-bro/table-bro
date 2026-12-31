import type {BroActionDetail, BroConfig, BroMenuOption, BroRow, BroRowContextMenuElement, BroRowContextMenuTarget, TableBroHTMLElement} from '@table-bro/core';
import {useRowContextMenu}                                                                                                              from '@table-bro/core';

import {afterEach, describe, expect, it, vi} from 'vitest';

import {withRowContextMenu, withRowSelection} from './table-bro.native';

withRowSelection();
useRowContextMenu();

/** A menu element of a skin: a list of buttons with the values of the items. */
class TestMenu extends HTMLElement {
  options!: BroRowContextMenuElement['options'];
  anchor!: BroRowContextMenuElement['anchor'];
  label!: string;

  connectedCallback(): void {
    this.setAttribute('role', 'menu');
    this.append(...this.options.filter(({value}) => value).map(({value, title}) => {
      const item = document.createElement('button');

      item.textContent = title ?? '';
      item.addEventListener('click', () => this.dispatchEvent(new CustomEvent('bro-menu', {detail: value})));

      return item;
    }));
    this.querySelector('button')?.focus();
  }
}

customElements.define('test-menu', TestMenu);

interface Person extends BroRow {
  id: number;
  name: string;
}

const people = (): Person[] => ['Ivan', 'Boris', 'Pavel', 'Andrey', 'Sergey', 'Dmitry', 'Oleg'].map((name, i) => ({id: i + 1, name}));
const options: BroMenuOption[] = [{value: 'rename', title: 'Rename'}, {divider: true}, {value: 'delete', title: 'Delete'}];

/** A table with the menu in the page, with the actions of the application that it sends. */
function menuTable(conf: Partial<BroConfig<Person>> = {}): {table: TableBroHTMLElement; rows: Person[]; actions: BroActionDetail<Person>[]} {
  const table = <TableBroHTMLElement>document.createElement('table-bro');
  const actions: BroActionDetail<Person>[] = [];
  const rows = people();

  table.addEventListener('bro-action', event => {
    const {detail} = <CustomEvent<BroActionDetail<Person>>>event;

    if (!detail.action?.startsWith('bro-')) {
      actions.push(detail);
    }
  });
  document.body.append(table);
  table.configure<Person>({
    cols: [
      {title: 'Name', name: 'name', sortKey: 'name'},
      {title: 'Site', name: 'site', html: true, component: {attrs: {value: (_, {id}) => `<a href="#${id}">Site</a>`}}}
    ],
    rows,
    conf: {skin: 'nv', rowSelection: true, rowContextMenu: {options}, components: {rowContextMenu: {selector: 'test-menu'}}, ...conf}
  });

  return {table, rows, actions};
}

const row = (table: Element, number: number) => table.querySelector<HTMLTableRowElement>(`.bro-table tr.bro-row[data-row-number="${number}"]`)!;
const button = (table: Element, number: number) => row(table, number).querySelector<HTMLElement>('.bro-row-context-menu-button a')!;
const menu = () => document.querySelector<TestMenu>('test-menu');
const choose = (title: string) => Array.from(menu()!.querySelectorAll('button')).find(({textContent}) => textContent === title)!.click();

/** A right click; gives whether the menu of the browser stays. */
function rightClick(target: Element): boolean {
  const {x, y} = target.getBoundingClientRect();
  const init = {bubbles: true, cancelable: true, button: 2, clientX: x + 2, clientY: y + 2};

  target.dispatchEvent(new PointerEvent('pointerdown', init));

  return target.dispatchEvent(new MouseEvent('contextmenu', init));
}

afterEach(() => {
  getSelection()?.removeAllRanges();
  document.body.replaceChildren();
});

/** The rows in the data of an action. */
const rowsOf = (detail?: BroActionDetail<Person>): Person[] | undefined => (<{rows?: Person[]} | undefined>detail?.data)?.rows;

describe('the context menu of a row', () => {
  it('leaves the menu of the browser to a row whose function returns nothing', () => {
    const {table} = menuTable({rowContextMenu: {options: () => <BroMenuOption[]><unknown>undefined}});

    expect(rightClick(row(table, 1).cells[2])).toBe(true);
    expect(menu()).toBeNull();
  });

  it('opens by a right click and sends the action with the row and the column', () => {
    const {table, rows, actions} = menuTable({texts: {rowContextMenu: {label: ({name}: Person) => `Actions of ${name}`}}});
    const cell = row(table, 2).querySelector('td[data-bro-column-key="name"]')!;

    expect(rightClick(cell)).toBe(false);
    expect(menu()!.label).toBe('Actions of Boris');
    expect(menu()!.anchor).toMatchObject({width: 0, height: 0});

    choose('Delete');

    expect(actions).toHaveLength(1);
    expect(actions[0]).toMatchObject({action: 'delete', data: {row: rows[1], col: {name: 'name'}}});
    expect(rowsOf(actions[0])).toEqual([rows[1]]);
    expect(rowsOf(actions[0])![0]).toBe(rows[1]);
  });

  it('opens by the button More of the row, which takes the focus back', async () => {
    const {table, rows, actions} = menuTable();
    const more = button(table, 3);

    await vi.waitFor(() => expect(more.getAttribute('aria-haspopup')).toBe('menu'));

    more.click();
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(menu()!.anchor.width).toBeGreaterThan(0);

    choose('Rename');
    expect(more.hasAttribute('aria-expanded')).toBe(false);
    expect(document.activeElement).toBe(more);
    expect(rowsOf(actions[0])).toEqual([rows[2]]);
  });

  it('has no button with moreButton: false', () => {
    const {table} = menuTable({rowContextMenu: {options, moreButton: false}});

    expect(table.querySelector('.bro-row-context-menu-button')).toBeNull();
    expect(rightClick(row(table, 1).cells[1])).toBe(false);
  });

  it('is for all the selected rows on one of them, and for the row alone on another', () => {
    const targets: BroRowContextMenuTarget<Person>[] = [];
    const {table, rows, actions} = menuTable({
      rowContextMenu: {
        options: target => {
          targets.push(target);

          return options;
        }
      }
    });

    table.selectRows([rows[0], rows[6]]);
    rightClick(row(table, 1).cells[1]);
    choose('Delete');
    rightClick(row(table, 2).cells[1]);
    choose('Delete');

    expect(targets.map(({rows: ofMenu}) => ofMenu)).toEqual([[rows[0], rows[6]], [rows[1]]]);
    expect(actions.map(rowsOf)).toEqual([[rows[0], rows[6]], [rows[1]]]);
    // The right click on the row out of the selection selects it in place of the selection
    expect(Array.from(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]'), tr => tr.getAttribute('data-row-number'))).toEqual(['2']);
  });

  it('changes no selection by the button More, by a right click in the selection and without rowSelection', () => {
    const {table, rows, actions} = menuTable();
    const selected = () => Array.from(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]'), tr => tr.getAttribute('data-row-number'));

    table.selectRows([rows[0], rows[2]]);
    button(table, 2).click();
    choose('Rename');
    expect(rowsOf(actions[0])).toEqual([rows[1]]);
    rightClick(row(table, 3).cells[1]);
    choose('Rename');
    expect(rowsOf(actions[1])).toEqual([rows[0], rows[2]]);
    expect(selected()).toEqual(['1', '3']);

    const {table: plain} = menuTable({rowSelection: false});

    expect(rightClick(row(plain, 2).cells[0])).toBe(false);
    expect(plain.querySelector('[aria-selected="true"]')).toBeNull();
  });

  it('has its button before a last column of the button of the details', () => {
    const {table} = menuTable();
    const last = () => Array.from(table.querySelectorAll('.bro-header-row th'), th => th.getAttribute('data-bro-column-key')).slice(-2);

    expect(last()).toEqual(['site', 'bro-row-context-menu']);

    table.configure<Person>({
      cols: [{title: 'Name', name: 'name'}, {title: '', name: 'details', component: {selector: 'bro-details-button', attrs: {title: 'Details', name: 'bro-details-toggle'}, event: 'action'}}],
      rows: people(),
      conf: {skin: 'nv', rowContextMenu: {options}, components: {rowContextMenu: {selector: 'test-menu'}}}
    });

    expect(last()).toEqual(['bro-row-context-menu', 'details']);
  });

  it('keeps the selection at a right click with selectOnRightClick: false', () => {
    const {table, rows, actions} = menuTable({rowContextMenu: {options, selectOnRightClick: false}});

    table.selectRows([rows[0]]);
    rightClick(row(table, 2).cells[1]);
    choose('Rename');

    expect(rowsOf(actions[0])).toEqual([rows[1]]);
    expect(Array.from(table.querySelectorAll('.bro-table .bro-row[aria-selected="true"]'), tr => tr.getAttribute('data-row-number'))).toEqual(['1']);
  });

  it('leaves the menu of the browser to links, selected text, the header and a row without items', () => {
    const {table} = menuTable({rowContextMenu: {options: ({row: {id}}) => id === 4 ? [{header: 'Nothing'}] : options}});

    expect(rightClick(row(table, 1).querySelector('a')!)).toBe(true);
    expect(rightClick(table.querySelector('.bro-header-row th')!)).toBe(true);
    expect(rightClick(row(table, 4).cells[1])).toBe(true);

    const value = row(table, 2).querySelector('td[data-bro-column-key="name"] span')!;

    getSelection()!.selectAllChildren(value);
    expect(rightClick(value)).toBe(true);
    expect(getSelection()!.toString()).toBe('Boris');
    expect(rightClick(row(table, 3).cells[1])).toBe(false);
  });

  it('closes without an action when its row leaves the page, and stays through a refresh of the same rows', () => {
    const {table, actions} = menuTable();

    button(table, 2).click();
    table.replaceRows(people());
    expect(menu()).not.toBeNull();
    choose('Rename');
    expect(rowsOf(actions[0])![0]).toMatchObject({id: 2});

    button(table, 2).click();
    table.replaceRows(people().filter(({id}) => id !== 2));
    expect(menu()).toBeNull();
    expect(actions).toHaveLength(1);
    expect(table.contains(document.activeElement)).toBe(true);
  });

  it('closes at a scroll of the page, and opens at the row of the next right click', () => {
    const {table} = menuTable({texts: {rowContextMenu: {label: ({name}: Person) => `Actions of ${name}`}}});

    rightClick(row(table, 1).cells[1]);
    document.dispatchEvent(new Event('scroll'));
    expect(menu()).toBeNull();

    rightClick(row(table, 1).cells[1]);
    rightClick(row(table, 2).cells[1]);
    expect(document.querySelectorAll('test-menu')).toHaveLength(1);
    expect(menu()!.label).toBe('Actions of Boris');
  });

  it('keeps the focus in the table when the row of the button leaves after its action', () => {
    const {table} = menuTable();

    button(table, 2).click();
    choose('Delete');
    table.replaceRows(people().filter(({id}) => id !== 2));

    expect(table.contains(document.activeElement)).toBe(true);
  });

  it('keeps the widths of the columns when rows leave, with a touch target wider than the button More', () => {
    const style = document.createElement('style');

    // The touch target of an icon button of Material lies outside its box
    style.textContent = '.bro-row-context-menu-button {position: relative; display: block; overflow: visible} .bro-row-context-menu-button::after {content: ""; position: absolute; right: -4px; width: 48px; height: 48px}';
    document.body.append(style);

    const {table, rows} = menuTable();
    const widths = () => Array.from(table.querySelectorAll('.bro-header-row th'), th => th.getBoundingClientRect().width.toFixed(1));
    const before = widths();

    [1, 2, 3].forEach(count => {
      table.replaceRows(rows.slice(count));
      table.getAnimations({subtree: true}).forEach(animation => animation.finish());
      expect(widths()).toEqual(before);
    });
  });
});

describe('the menu element of the vanilla skins', () => {
  const nativeMenu = () => document.querySelector<HTMLElement>('bro-row-context-menu [role="menu"]');
  const click = (target: Element, x: number, y: number) => target.dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, button: 2, clientX: x, clientY: y}));

  it('opens in the table, and a right click next to it opens the menu of the row under the pointer', async () => {
    withRowContextMenu();

    const labels: string[] = [];
    const {table} = menuTable({components: {}, texts: {rowContextMenu: {label: ({name}: Person) => `Actions of ${name}`}}});
    const style = document.createElement('style');

    // The popover covers the window
    style.textContent = '.bro-row-context-menu-popover {position: fixed; inset: 0; width: 100%; height: 100%}';
    document.body.append(style);

    for (const number of [2, 1]) {
      const {x, y} = row(table, number).cells[1].getBoundingClientRect();

      click(document.elementFromPoint(x + 2, y + 2)!, x + 2, y + 2);
      labels.push(nativeMenu()!.getAttribute('aria-label')!);
    }

    expect(labels).toEqual(['Actions of Boris', 'Actions of Ivan']);
    expect(document.querySelectorAll('bro-row-context-menu')).toHaveLength(1);

    window.dispatchEvent(new Event('resize'));
    expect(nativeMenu()).toBeNull();
  });
});
