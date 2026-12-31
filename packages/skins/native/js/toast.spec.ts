import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {afterEach, describe, expect, it, vi} from 'vitest';

import './table-bro.native';

/** A table in the page, with the actions it sends. */
function toastTable(): {table: TableBroHTMLElement; actions: BroActionDetail[]} {
  const table = <TableBroHTMLElement>document.createElement('table-bro');
  const actions: BroActionDetail[] = [];

  table.addEventListener('bro-action', event => actions.push((<CustomEvent>event).detail));
  document.body.append(table);
  table.configure({cols: [{title: 'Name', name: 'name'}], rows: [{name: 'Ivan'}, {name: 'Boris'}], conf: {skin: 'nv'}});

  return {table, actions};
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('the toast of the table', () => {
  const toast = (table: Element) => table.querySelector('.bro-toast-text')?.textContent;

  it('takes only a toast with a text', () => {
    expect(() => toastTable().table.showToast(<{text: string}>{})).toThrow('showToast() takes a toast with a text');
  });

  it('stays with its action until the user presses it, and sends the action once', () => {
    vi.useFakeTimers();

    const {table, actions} = toastTable();

    table.showToast({text: '2 rows were deleted', action: {buttonTitle: 'Undo', eventType: 'restore'}});
    vi.advanceTimersByTime(60000);
    expect(toast(table)).toBe('2 rows were deleted');

    table.querySelector<HTMLElement>('.bro-toast button')!.click();

    expect(toast(table)).toBeUndefined();
    expect(actions.map(({action}) => action)).toEqual(['restore']);
  });

  it('stays until the end of the animation that the skin gives it, without clicks and focus', async () => {
    const style = document.createElement('style');

    style.textContent = '@keyframes leave { to { opacity: 0; } } .bro-toast-leaving > * { animation: leave 50ms forwards; }';
    document.body.append(style);

    const {table, actions} = toastTable();

    table.showToast({text: 'Deleted', action: {buttonTitle: 'Undo', eventType: 'restore'}});

    const el = table.querySelector<HTMLElement>('.bro-toast-container')!;

    el.querySelector<HTMLElement>('.bro-toast button')!.click();
    expect(actions.length).toBe(1);
    expect(el.isConnected).toBe(true);
    expect(el.inert).toBe(true);

    // A new toast shows at once, and only the previous one goes
    table.showToast({text: 'Restored'});
    await vi.waitFor(() => expect(el.isConnected).toBe(false));
    expect(toast(table)).toBe('Restored');
  });

  it('goes by itself without an action, and by its close button with one', () => {
    vi.useFakeTimers();

    const {table, actions} = toastTable();

    table.showToast({text: 'Copied'});
    vi.advanceTimersByTime(4900);
    expect(toast(table)).toBe('Copied');
    vi.advanceTimersByTime(200);
    expect(toast(table)).toBeUndefined();

    table.showToast({text: 'Deleted', action: {buttonTitle: 'Undo', eventType: 'restore'}});
    table.querySelector<HTMLElement>('.bro-toast-close a')!.click();
    expect(toast(table)).toBeUndefined();
    expect(actions).toEqual([]);
  });
});
