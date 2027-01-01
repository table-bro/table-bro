import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}             from '@table-bro/angular';
import type {BroCol, BroConfig} from '@table-bro/core';

import {loadOrders, type Order} from './api';

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [failed]="failed()"></table-bro-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroNg
  ]
})
export class OrdersComponent {
  cols = signal<BroCol<Order>[]>([
    {title: 'Description', name: 'description'},
    {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
  ]);

  rows = signal<Order[] | undefined>(undefined);

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    components: {
      state: {
        fontIcon: false, // the skin shows the icons of a font by default
        lottie: true,
        lottieHTML: iconSrc => `<lottie-player autoplay mode="normal" src="${iconSrc}"></lottie-player>`,
        states: {
          loading: ['lottie/mat/loading.json', 'Loading'],
          'no-data': ['lottie/mat/no-data.json', 'No data'],
          'not-found': ['lottie/mat/no-data.json', 'No records found'],
          fail: ['lottie/mat/fail.json', 'Failed']
        },
        statesDark: {
          loading: ['lottie/mat/dark/loading.json', 'Loading'],
          'no-data': ['lottie/mat/dark/no-data.json', 'No data'],
          'not-found': ['lottie/mat/dark/no-data.json', 'No records found'],
          fail: ['lottie/mat/dark/fail.json', 'Failed']
        }
      }
    }
  });

  failed = signal<boolean>(false);

  // The table shows Loading until its rows come
  constructor() {
    loadOrders().then(rows => this.rows.set(rows), () => this.failed.set(true));
  }
}
