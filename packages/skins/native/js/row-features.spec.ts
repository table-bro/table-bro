import {registerSkin, type TableBroHTMLElement} from '@table-bro/core';

import {afterEach, expect, it, vi} from 'vitest';

import {nativeSkinConfig, withRowSelection} from './table-bro.native';

afterEach(() => {
  vi.restoreAllMocks();
  document.body.replaceChildren();
});

function table(): TableBroHTMLElement {
  const el = <TableBroHTMLElement>document.createElement('table-bro');

  document.body.append(el);
  el.configure({cols: [{title: 'Name', name: 'name'}], rows: [{id: 1, name: 'Ivan'}], conf: {skin: 'nv', rowSelection: true}});

  return el;
}

it('names the function of a feature that the application has not connected, and selects rows once it has', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const without = table();

  expect(error.mock.calls).toEqual([[expect.stringContaining('rowSelection needs withRowSelection() of the skin')]]);
  expect(without.querySelectorAll('.bro-table .bro-row[data-row-number]')).toHaveLength(1);
  expect(without.querySelectorAll('bro-checkbox')).toHaveLength(0);

  withRowSelection();

  const connected = table();

  connected.selectRows([{id: 1}]);
  expect(error).toHaveBeenCalledTimes(1);
  expect(connected.querySelectorAll('.bro-table .bro-row[aria-selected="true"]')).toHaveLength(1);
});

it.each([['rowSelection', true, 'checkbox'], ['rowContextMenu', {options: [{value: 'open', title: 'Open'}]}, 'rowContextMenu']])('names %s that the skin has no element for, and shows the rows', (option, value, component) => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const components = {...nativeSkinConfig.components, checkbox: undefined, rowContextMenu: undefined};
  const el = <TableBroHTMLElement>document.createElement('table-bro');

  registerSkin('nv-old', {...nativeSkinConfig, components});
  document.body.append(el);
  el.configure({cols: [{title: 'Name', name: 'name'}], rows: [{id: 1, name: 'Ivan'}], conf: {skin: 'nv-old', [option]: value}});

  expect(error.mock.calls).toEqual([[expect.stringContaining(`components.${component}`)]]);
  expect(el.querySelectorAll('.bro-table .bro-row[data-row-number]')).toHaveLength(1);
});
