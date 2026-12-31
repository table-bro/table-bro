import '@angular/compiler';
import {provideZonelessChangeDetection}               from '@angular/core';
import {type ComponentFixture, TestBed}               from '@angular/core/testing';
import {BrowserTestingModule, platformBrowserTesting} from '@angular/platform-browser/testing';

import type {BroActionDetail, BroQuery} from '@table-bro/core';

import {afterEach, beforeEach, describe, expect, it} from 'vitest';

import {withRowSelection} from '../../../skins/native/js/table-bro.native';
import {TableBroNg}       from './table-bro-ng';

withRowSelection();
TestBed.initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

interface Order {
  id: number;
  name: string;
}

const total = 40;
const pageOf = ({page, pageSize}: Pick<BroQuery, 'page' | 'pageSize'>): Order[] => Array.from({length: pageSize}, (_, i) => (page - 1) * pageSize + i + 1).map(id => ({id, name: `Order ${id}`}));

beforeEach(() => {
  TestBed.configureTestingModule({providers: [provideZonelessChangeDetection()]});
});

afterEach(() => TestBed.resetTestingModule());

/** The wrapper with the skin nv in the page, and what it emits. */
async function create(): Promise<{fixture: ComponentFixture<TableBroNg<Order>>; host: HTMLElement; queries: BroQuery<Order>[]; actions: BroActionDetail<Order>[]; set(inputs: Record<string, unknown>): Promise<void>}> {
  const fixture = TestBed.createComponent<TableBroNg<Order>>(TableBroNg);
  const host = <HTMLElement>fixture.nativeElement;
  const queries: BroQuery<Order>[] = [];
  const actions: BroActionDetail<Order>[] = [];

  const set = async (inputs: Record<string, unknown>) => {
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    await fixture.whenStable();
  };

  document.body.append(host);
  fixture.componentInstance.query.subscribe(query => queries.push(query));
  fixture.componentInstance.action.subscribe(action => actions.push(action));
  await set({cols: [{title: 'Name', name: 'name'}], conf: {skin: 'nv', server: true, pageSize: 5, rowSelection: true}, rows: pageOf({page: 1, pageSize: 5}), total});

  return {fixture, host, queries, actions, set};
}

const names = (host: Element) => Array.from(host.querySelectorAll('.bro-table .bro-row[data-row-number]')).map(row => row.textContent!.match(/Order \d+/)![0]);
const orders = (length: number) => Array.from({length}, (_, i) => `Order ${i + 1}`);
const range = (host: Element) => host.querySelector('bro-paginator')!.textContent!.match(/\d+ – \d+ of \d+/)?.[0];
const next = (host: Element) => Array.from(host.querySelectorAll<HTMLElement>('bro-paginator a')).find(link => link.textContent!.includes('Next'))!.click();
const retry = (host: Element) => host.querySelector<HTMLElement>('.bro-state-retry button');

describe('a failed page of TableBroNg', () => {
  // The page may end the failure with the answer, or at once with its next request
  it.each([['with the answer', {loading: true}], ['with the request', {loading: true, failed: false}], ['with the request, without loading', {failed: false}]])('keeps the loaded pages through a retry, whose failure ends %s', async (_, request) => {
    const {host, queries, set} = await create();

    next(host);
    await set({rowsToAppend: pageOf(queries.at(-1)!), total});
    next(host);
    await set({loading: false, failed: true});
    expect(names(host)).toEqual(orders(10));

    // The retry fails too, and the button is there again
    for (let i = 0; i < 2; i++) {
      retry(host)!.click();
      expect(queries.at(-1)).toEqual({page: 3, pageSize: 5});
      await set(request);
      await set({loading: false, failed: true});
      expect(names(host)).toEqual(orders(10));
      expect(range(host)).toBe('11 – 15 of 40');
    }

    expect(queries).toHaveLength(4);
    retry(host)!.click();
    await set(request);
    await set({loading: false, failed: false, rowsToAppend: pageOf(queries.at(-1)!), total});

    expect(names(host)).toEqual(orders(15));
    expect(range(host)).toBe('11 – 15 of 40');
    expect(retry(host)).toBeNull();
  });
});

describe('the methods of TableBroNg', () => {
  it('select rows and show a toast', async () => {
    const {fixture, host, actions} = await create();

    fixture.componentInstance.selectRows([{id: 2, name: 'Order 2'}]);
    fixture.componentInstance.showToast({text: 'Saved'});

    expect(actions.at(-1)).toMatchObject({action: 'bro-selection-change', data: {rows: [{id: 2, name: 'Order 2'}]}});
    expect(host.querySelector('.bro-toast-text')!.textContent).toBe('Saved');
  });

  it('tell that the table of a new config starts without the selection', async () => {
    const {fixture, actions, set} = await create();

    fixture.componentInstance.selectRows([{id: 2, name: 'Order 2'}]);
    await set({conf: {skin: 'nv', server: true, pageSize: 10, rowSelection: true}});
    expect(actions.at(-1)).toEqual({action: 'bro-selection-change', selector: 'table-bro', data: {rows: []}});

    const {length} = actions;

    await set({conf: {skin: 'nv', server: true, pageSize: 5, rowSelection: true}});
    expect(actions).toHaveLength(length);
  });
});
