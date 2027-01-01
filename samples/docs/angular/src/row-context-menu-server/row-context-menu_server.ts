import {ChangeDetectionStrategy, Component, signal, viewChild} from '@angular/core';

import {TableBroNg}                                        from '@table-bro/angular';
import type {BroActionDetail, BroCol, BroConfig, BroQuery} from '@table-bro/core';

import {deleteOrders, loadOrders, type Order, restoreOrders} from './api';

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [total]="total()" [rowsToAppend]="rowsToAppend()"
                  [loading]="loading()" [failed]="failed()"
                  (query)="onQueryTable($event)"
                  (action)="onAction($event)"></table-bro-ng>`,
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

  conf = signal<BroConfig<Order>>({
    skin: 'mat',
    toolbarTitle: 'Orders',
    server: true,
    pageSize: 5,
    rowSelection: true,
    rowContextMenu: {
      options: ({rows}) => [
        {value: 'orders-delete', title: rows.length > 1 ? `Delete ${rows.length}` : 'Delete', iconHTML: 'delete'}
      ]
    }
  });

  rows = signal<Order[] | undefined>(undefined);
  rowsToAppend = signal<Order[] | undefined>(undefined);
  total = signal<number>(0);
  loading = signal<boolean>(false);
  failed = signal<boolean>(false);

  private table = viewChild.required<TableBroNg<Order>>(TableBroNg);
  private lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  private loadedQuery = '';
  /** The ids of the last deletion, for Undo. */
  private deleted: number[] = [];

  constructor() {
    this.onQueryTable(this.lastQuery);
  }

  // Output: the chosen item, with all the rows of the action, those of other pages too
  async onAction({action, data}: BroActionDetail<Order>) {
    if (action === 'orders-delete' && data?.rows) {
      this.deleted = data.rows.map(({id}) => id);

      // The rows stay selected under the progress until the server has deleted them
      this.loading.set(true);
      await deleteOrders(this.deleted);
      await this.reload();
      this.table().selectRows([]);
      this.table().showToast({text: `${this.deleted.length} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      await restoreOrders(this.deleted);
      await this.reload();
    }
  }

  // Output: the table needs the rows of a page, a sort or a search
  async onQueryTable(query: BroQuery<Order>) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    this.lastQuery = query;
    this.loading.set(true);

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== this.lastQuery) {
        return; // a newer query came while this one loaded
      }

      this.failed.set(false);
      this.total.set(total);

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (queryKey !== this.loadedQuery) {
        this.loadedQuery = queryKey;
        this.rows.set(rows);
      } else {
        this.rowsToAppend.set(rows);
      }
    } catch {
      if (query === this.lastQuery) {
        this.failed.set(true);
      }
    } finally {
      if (query === this.lastQuery) {
        this.loading.set(false);
      }
    }
  }

  /** The first page again after a change on the server, with the same sort and search. */
  private reload(): Promise<void> {
    this.loadedQuery = '';

    return this.onQueryTable({...this.lastQuery, page: 1});
  }
}
