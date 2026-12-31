import {type BroResolvedConfig, events, resolveTexts, type TableBroHTMLElement} from '@table-bro/core';

import {createTheme}                         from '@mui/material/styles';
import {createElement, useEffect, useRef}    from 'react';
import {createRoot}                          from 'react-dom/client';
import {afterEach, describe, expect, it, vi} from 'vitest';

import {setServerRender}                                                                                      from './bro-mui-element';
import {muiSkinConfig, setMuiTheme, setTagsTexts, withRowContextMenu, withRowSelection, withSwitch, withTags} from './table-bro.react-mui';

// The CSS of the core and of the skin from their builds: the table measures its columns in them
const skinCssModule: string = '../dist/table-bro.react-mui.min.css?inline';
const {default: skinCss} = <{default: string}>await import(/* @vite-ignore */ skinCssModule);
const coreCssModule: string = '../../../core/dist/table-bro.min.css?inline';
const {default: coreCss} = <{default: string}>await import(/* @vite-ignore */ coreCssModule);

// The optional elements, as a page with tags and switches defines them after the import of the skin, and the theme of
// the application with the CSS variables of MUI
withTags();
withRowSelection();
withRowContextMenu();
withSwitch();
setMuiTheme(createTheme({cssVariables: {colorSchemeSelector: 'data-mui-color-scheme'}, colorSchemes: {light: true, dark: true}}));

// The elements of the MUI skin, as the table creates them: with the config of a table
const config = <BroResolvedConfig><unknown>{...muiSkinConfig, skin: 'mui', texts: resolveTexts({noItems: 'Nothing', loadingProgress: 'Loading the rows'})};

function element(tag: string, attributes: Record<string, string> = {}, properties: Record<string, unknown> = {}): HTMLElement {
  const el = document.createElement(tag);

  Object.assign(el, {config, ...properties});
  Object.entries(attributes).forEach(([name, value]) => el.setAttribute(name, value));
  document.body.append(el);

  return el;
}

/** The CSS of the core and of the skin, in the body: the head keeps the styles of MUI. */
function styles(): void {
  const style = document.createElement('style');

  style.textContent = coreCss + skinCss;
  document.body.append(style);
}

afterEach(() => document.body.replaceChildren());

describe('the MUI button', () => {
  it('renders a text button with its title, or an icon button named by its label, and sends its event type', () => {
    const titled = element('bro-mui-button', {'button-title': 'Details', icon: 'expand_more', 'event-type': 'open'});
    const icon = element('bro-mui-button', {icon: 'close', label: 'Close'});
    const actions: string[] = [];

    titled.addEventListener('action', event => actions.push((<CustomEvent<string>>event).detail));
    titled.querySelector('button')!.click();

    expect(titled.querySelector('button')!.textContent).toBe('expand_moreDetails');
    expect(titled.querySelector(muiSkinConfig.components.button.iconSelector)).not.toBeNull();
    expect(icon.querySelector('button')!.getAttribute('aria-label')).toBe('Close');
    expect(actions).toEqual(['open']);
  });

  it('keeps its React tree through a move in the DOM and drops it out of the DOM', async () => {
    const button = element('bro-mui-button', {icon: 'close', label: 'Close'});
    const rendered = button.querySelector('button');

    document.body.prepend(button);
    await Promise.resolve();

    expect(button.querySelector('button')).toBe(rendered);

    button.remove();
    await Promise.resolve();

    expect(button.childElementCount).toBe(0);
  });

  it('renders its markup in a server DOM once, also when it connects there again', async () => {
    // The render of the server entry, as a prerender on the server has it: a server DOM has a window of its own
    setServerRender(() => '<button></button>');

    const server = document.implementation.createHTMLDocument('');
    const button = document.createElement('bro-mui-button');

    Object.assign(button, {config});
    server.body.append(button);
    button.remove();
    await Promise.resolve();
    server.body.append(button);

    expect(button.querySelectorAll('.bro-mui-root')).toHaveLength(1);
  });
});

describe('the MUI progress bar', () => {
  it('has the name of the config and follows its value in the determinate mode', () => {
    const indeterminate = element('bro-mui-progress-bar', {mode: 'indeterminate'}).querySelector('[role="progressbar"]')!;
    const determinate = element('bro-mui-progress-bar', {mode: 'determinate', value: '30'});

    expect(indeterminate.getAttribute('aria-label')).toBe('Loading the rows');
    expect(indeterminate.hasAttribute('aria-valuenow')).toBe(false);

    expect(determinate.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('30');
    determinate.setAttribute('value', '60');
    expect(determinate.querySelector('[role="progressbar"]')!.getAttribute('aria-valuenow')).toBe('60');
  });
});

describe('the MUI tags', () => {
  it('renders the items of the field as chips, and the text of an empty cell that setTagsTexts() changes', () => {
    const col = {name: 'tags', title: 'Tags'};
    const tags = element('bro-mui-tags', {}, {col, row: {tags: ['red', 'green']}});
    const empty = element('bro-mui-tags', {}, {col, row: {tags: []}});

    expect([...tags.querySelectorAll('.MuiChip-label')].map(chip => chip.textContent)).toEqual(['red', 'green']);
    expect(empty.querySelector('.MuiChip-label')!.textContent).toBe('Nothing');

    setTagsTexts({empty: 'No tags'});

    expect(empty.querySelector('.MuiChip-label')!.textContent).toBe('No tags');
  });
});

describe('the MUI checkbox', () => {
  it('shows the state and the name of its attributes, and sends a change of the user', () => {
    const checkbox = element('bro-mui-checkbox', {label: 'Select Ivan', checked: 'false', indeterminate: 'true', disabled: 'false'});
    const changes: boolean[] = [];
    const input = () => checkbox.querySelector('input')!;

    checkbox.addEventListener('bro-checkbox', event => changes.push((<CustomEvent<boolean>>event).detail));

    expect(input().getAttribute('aria-label')).toBe('Select Ivan');
    expect([input().checked, input().disabled]).toEqual([false, false]);

    input().click();
    checkbox.setAttribute('checked', 'true');
    checkbox.setAttribute('indeterminate', 'false');
    checkbox.setAttribute('disabled', 'true');

    expect(changes).toEqual([true]);
    expect([input().checked, input().disabled]).toEqual([true, true]);
  });
});

describe('the toolbar of the selection in the MUI skin', () => {
  it('has the close button in place of the navigation icon, no search, and a title that follows the selection', () => {
    const toolbar = element('bro-mui-toolbar-main', {selection: '1 selected', buttons: JSON.stringify([{buttonTitle: 'Delete', eventType: 'delete', iconHTML: 'delete'}])});
    const actions: string[] = [];

    toolbar.addEventListener(events.toolbarEvent, event => actions.push((<CustomEvent<string>>event).detail));

    const buttons = Array.from(toolbar.querySelectorAll('button'));

    buttons.forEach(button => button.click());
    toolbar.setAttribute('selection', '2 selected');

    expect(buttons.map(button => button.getAttribute('aria-label'))).toEqual(['Clear selection', 'Delete']);
    expect(actions).toEqual([events.toolbarSelectionCloseEvent, 'delete']);
    expect(toolbar.querySelector('.bro-toolbar-title')!.textContent).toBe('2 selected');
    expect(toolbar.querySelectorAll('button')[1]).toBe(buttons[1]);
  });

  it('has the button Select all while the table offers it', () => {
    const toolbar = element('bro-mui-toolbar-main', {selection: '5 selected', buttons: '[]'});
    const actions: string[] = [];
    const offer = () => toolbar.querySelector<HTMLElement>('.bro-toolbar-select-all:not([hidden])');

    toolbar.addEventListener(events.toolbarEvent, event => actions.push((<CustomEvent<string>>event).detail));
    expect(offer()).toBeNull();

    toolbar.setAttribute('select-all', 'Select all 430');
    expect(offer()!.textContent!.trim()).toBe('done_allSelect all 430');
    // The icon is no part of the name of the button
    expect(offer()!.querySelector('[aria-hidden="true"]')!.textContent).toBe('done_all');

    offer()!.click();
    toolbar.removeAttribute('select-all');

    expect(actions).toEqual([events.toolbarSelectionAllEvent]);
    expect(offer()).toBeNull();
  });
});

describe('the MUI switch', () => {
  it('shows the boolean of the row, is named by the title of the column and sends its action', () => {
    const toggle = element('bro-mui-switch', {name: 'toggle-active'}, {col: {name: 'active', title: 'Active'}, row: {active: true}});
    const input = toggle.querySelector('input')!;
    const actions: string[] = [];

    toggle.addEventListener('action', event => actions.push((<CustomEvent<string>>event).detail));
    input.click();

    expect(input.getAttribute('aria-label')).toBe('Active');
    expect(actions).toEqual(['toggle-active']);
  });
});

describe('the MUI sort header', () => {
  it('sorts descending, ascending, then not, and a sort of another column resets its arrow', () => {
    const header = <HTMLElement & {activeSort?: unknown}>element('bro-mui-sort-header', {'header-title': 'Price', 'sort-id': 'price', 'arrow-position': 'before'});
    const sorts: unknown[] = [];

    header.addEventListener('bro-action', event => sorts.push((<CustomEvent>event).detail.data));

    const label = () => header.querySelector<HTMLElement>('.MuiTableSortLabel-root')!;

    label().click();
    expect(label().classList.contains('Mui-active')).toBe(true);
    label().click();
    label().click();

    expect(sorts).toEqual([
      {sortKey: 'price', sortDirection: 'desc'},
      {sortKey: 'price', sortDirection: 'asc'},
      {sortKey: 'price', sortDirection: undefined}
    ]);

    label().click();
    header.activeSort = {sortKey: 'name', sortDirection: 'asc'};

    expect(label().classList.contains('Mui-active')).toBe(false);
    expect(label().classList.contains('bro-mui-sort-header_before')).toBe(true);
    expect(header.querySelector('.bro-mui-sort-header-content')!.textContent).toBe('Price');
  });
});

describe('the MUI paginator', () => {
  it('shows the range of the texts of the table and sends the event page', () => {
    const paginator = element('bro-mui-paginator', {}, {pageIndex: 0, pageSize: 5, length: 12, pageSizeOptions: [5, 10], showFirstLastButtons: true});
    const pages: unknown[] = [];

    paginator.addEventListener('page', event => pages.push((<CustomEvent>event).detail));
    paginator.querySelector<HTMLElement>(`button[aria-label="${config.texts.nextPage}"]`)!.click();

    expect(paginator.querySelector('.MuiTablePagination-displayedRows')!.textContent).toBe(config.texts.rangeLabel(1, 5, 12));
    expect(pages).toEqual([{pageIndex: 1, previousPageIndex: 0, pageSize: 5, length: 12}]);

    (<HTMLElement & {disabled: boolean}>paginator).disabled = true;

    expect(paginator.querySelector<HTMLButtonElement>(`button[aria-label="${config.texts.previousPage}"]`)!.disabled).toBe(true);
  });
});

describe('the MUI toolbar', () => {
  it('takes the nodes of the table before and after it renders', () => {
    const toolbar = document.createElement('bro-mui-toolbar') as HTMLElement & {appendToolbarContent(...nodes: Node[]): void};
    const before = document.createElement('input');
    const after = document.createElement('span');

    toolbar.appendToolbarContent(before);
    document.body.append(toolbar);
    toolbar.appendToolbarContent(after);

    expect([...toolbar.querySelector('.MuiToolbar-root')!.children]).toEqual([before, after]);
  });

  it('takes the nodes of the table into its markup in a server DOM', () => {
    setServerRender(() => '<div class="MuiToolbar-root bro-toolbar-content"></div>');

    const server = document.implementation.createHTMLDocument('');
    const toolbar = document.createElement('bro-mui-toolbar') as HTMLElement & {appendToolbarContent(...nodes: Node[]): void};
    const before = server.createElement('input');
    const after = server.createElement('span');

    toolbar.appendToolbarContent(before);
    server.body.append(toolbar);
    toolbar.appendToolbarContent(after);

    expect([...toolbar.querySelector('.MuiToolbar-root')!.children]).toEqual([before, after]);
  });

  it('renders an element of the skin among its nodes at once, as the close button of the filter drawer', () => {
    const errors = vi.spyOn(console, 'error');
    const toolbar = document.createElement('bro-mui-toolbar') as HTMLElement & {appendToolbarContent(...nodes: Node[]): void};
    const close = document.createElement('bro-mui-button');

    close.setAttribute('icon', 'close');
    close.setAttribute('label', 'Close');
    toolbar.appendToolbarContent(close);
    document.body.append(toolbar);

    expect(close.querySelector('button')!.getAttribute('aria-label')).toBe('Close');
    expect(errors).not.toHaveBeenCalled();

    errors.mockRestore();
  });

  it('sends the search and the buttons of the config as the event of the toolbar', () => {
    const toolbar = element('bro-mui-toolbar-main', {title: 'Orders', buttons: JSON.stringify([{buttonTitle: 'Filters', eventType: events.filtersToggleEvent, iconHTML: 'filter_list'}])});
    const actions: string[] = [];

    toolbar.addEventListener(events.toolbarEvent, event => actions.push((<CustomEvent<string>>event).detail));
    toolbar.querySelector<HTMLElement>('.bro-toolbar-button-search')!.click();
    toolbar.querySelector<HTMLElement>('button[aria-label="Filters"]')!.click();

    expect(toolbar.querySelector('.bro-toolbar-title')!.textContent).toBe('Orders');
    expect(actions).toEqual([events.toolbarSearchOpenEvent, events.filtersToggleEvent]);
  });
});

describe('a table of the skin mui', () => {
  it('renders the components of MUI with the theme of the application', () => {
    const table = document.createElement('table-bro');

    styles();
    document.body.append(table);
    table.configure({cols: [{name: 'price', title: 'Price', dataType: 'number'}], rows: [{price: 1}, {price: 2}], conf: {skin: 'mui', toolbarTitle: 'Orders'}});

    expect(table.querySelector('bro-mui-toolbar-main .MuiToolbar-root')).not.toBeNull();
    expect(table.querySelectorAll('.bro-mui-sort-header-content').length).toBeGreaterThan(0);
    expect(table.querySelector('bro-mui-paginator .MuiTablePagination-root')).not.toBeNull();
  });

  it('renders its elements when React configures it in an effect through a microtask, after the commit of React', async () => {
    const errors = vi.spyOn(console, 'error');
    const host = document.createElement('div');
    let table: TableBroHTMLElement | null = null;

    styles();
    document.body.append(host);

    function Orders() {
      const ref = useRef<TableBroHTMLElement>(null);

      useEffect(() => {
        table = ref.current!;
        queueMicrotask(() => table!.configure({cols: [{name: 'price', title: 'Price', dataType: 'number'}], rows: [{price: 1}, {price: 2}], conf: {skin: 'mui', toolbarTitle: 'Orders'}}));
      }, []);

      return createElement('table-bro', {ref});
    }

    createRoot(host).render(createElement(Orders));
    await vi.waitFor(() => expect(table?.querySelector('bro-mui-paginator .MuiTablePagination-root')).toBeInstanceOf(HTMLElement));

    expect([...table!.querySelectorAll('.bro-mui-sort-header-content')].map(content => content.textContent)).toContain('Price');
    expect(errors).not.toHaveBeenCalled();

    errors.mockRestore();
  });
});

describe('the context menu of a row in the MUI skin', () => {
  const options = [
    {value: 'open', title: 'Open', disabled: true},
    {value: 'copy', title: 'Copy', trailingText: 'C'},
    {divider: true},
    {header: 'Department'},
    {value: 'design', title: 'Design', type: 'radio', checked: true},
    {value: 'hidden', title: 'Show hidden', type: 'checkbox'}
  ];
  const items = () => Array.from(document.querySelectorAll<HTMLElement>('[role^="menuitem"]'));

  function menu(): {closed: (string | null)[]; el: HTMLElement} {
    const el = document.createElement('bro-mui-row-context-menu');
    const closed: (string | null)[] = [];

    Object.assign(el, {config, options, label: 'Actions of Ivan', anchor: {x: 20, y: 20, width: 0, height: 0}});
    el.addEventListener('bro-menu', event => closed.push((<CustomEvent<string | null>>event).detail));
    document.body.append(el);

    return {closed, el};
  }

  /** The table removes the element, which takes its menu out of the body of the page. */
  async function remove(el: HTMLElement): Promise<void> {
    el.remove();
    await Promise.resolve();
  }

  it('opens at once with its items, the focus on the first one that is not disabled, and sends the value of the chosen one', async () => {
    const {closed, el} = menu();

    await vi.waitFor(() => expect(document.activeElement).toBe(items()[1]));
    expect(items().map(item => [item.getAttribute('role'), item.getAttribute('aria-checked')])).toEqual([
      ['menuitem', null], ['menuitem', null], ['menuitemradio', 'true'], ['menuitemcheckbox', 'false']
    ]);
    expect(document.querySelector('[role="menu"]')!.getAttribute('aria-label')).toBe('Actions of Ivan');
    expect(document.body.textContent).toContain('Department');

    items()[2].click();
    await vi.waitFor(() => expect(closed).toEqual(['design']));
    await remove(el);
  });

  it('sends null once when a key closes it', async () => {
    const {closed, el} = menu();

    await vi.waitFor(() => expect(document.activeElement).toBe(items()[1]));
    document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', {key: 'Tab', bubbles: true, cancelable: true}));

    await vi.waitFor(() => expect(closed).toEqual([null]));
    await remove(el);
  });
});
