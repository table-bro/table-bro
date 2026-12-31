import {describe, expect, it} from 'vitest';

import type {BroConfig, BroRow} from './table-bro';

/** Rows declared in the three ways of an application: tsc checks this file with the sources. */
interface Order {
  id: number;
  paid: boolean;
}

type Person = {id: number; name: string};

class Ticket {
  constructor(readonly id: number, private readonly text: string) {
  }

  title(): string {
    return this.text;
  }
}

describe('the types of the rows', () => {
  it('give the functions of a config the rows of the application', () => {
    const orders: BroConfig<Order> = {
      components: {toolbarSelection: {buttons: (rows: Order[]) => rows.every(({paid}) => paid) ? [] : [{buttonTitle: 'Pay', eventType: 'pay'}]}},
      texts: {checkbox: {rowLabel: (row: Order) => `Select order ${row.id}`}, rowContextMenu: {label: (row: Order) => `Actions of ${row.id}`}},
      rowContextMenu: {options: ({row, rows}) => [{value: 'pay', title: `Pay ${rows.length}`, disabled: row.paid}]}
    };
    const people: BroConfig<Person> = {texts: {checkbox: {rowLabel: ({name}: Person) => name}}, components: {toolbarSelection: {buttons: (rows: Person[]) => [{buttonTitle: rows[0].name, eventType: 'open'}]}}};
    const tickets: BroConfig<Ticket> = {texts: {checkbox: {rowLabel: (ticket: Ticket) => ticket.title()}}, rowContextMenu: {options: ({row}) => [{value: row.title()}]}};
    // @ts-expect-error an order has no name
    const wrong: BroConfig<Order> = {rowContextMenu: {options: ({row}) => [{value: row.name}]}};

    expect([orders, people, tickets].map(config => typeof config.texts!.checkbox!.rowLabel)).toEqual(Array(3).fill('function'));
    expect(wrong.rowContextMenu).toBeDefined();
  });

  it('let a config for any row serve a table of the application', () => {
    const any: BroConfig = {texts: {checkbox: {rowLabel: (row: BroRow) => `${row['id']}`}}, rowContextMenu: {options: ({rows}) => [{value: `${rows.length}`}]}};
    const orders: BroConfig<Order> = any;
    const people: BroConfig<Person> = any;

    expect([orders, people]).toEqual([any, any]);
  });
});
