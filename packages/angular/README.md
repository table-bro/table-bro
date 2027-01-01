# @table-bro/angular

The Angular wrapper of [Table, Bro](https://table-bro.com) (Data table Facade), pixel-perfect Material data tables for
Angular: the `<table-bro-ng>` component with signal inputs and outputs over the `<table-bro>` Custom Element.

The wrapper is a facade: an Angular page gets one typed surface for the whole data table and never calls the element or
listens to its events itself. What it does besides the binding:

- **The state as inputs.** The page gives the rows, the total, the loading, the failure, the filters of a filter drawer
  and the theme as signals; the wrapper turns each change into the right call of the element, the rows and the total of
  one answer as one delivery.
- **The server mode as one output.** Paging, sorting, the search and the filters reach the page as one `query`, a
  `BroQuery`; the page answers with the rows, or with `rowsToAppend` for the next page.
- **No change detection from the table.** The table works outside the Angular zone, so its animation frames start no
  change detection; the outputs emit inside the zone.
- **Server-side rendering.** During Angular SSR the wrapper prerenders the table in its loading state, and the browser
  renders the table in that element.
- **Contracts of the page.** `BroFacade` and `BroServerFacade` describe the wrapper, `BroContainer` and
  `BroServerContainer` the page component that feeds it, `BroService` and `BroServerPage` the service that turns a
  `BroQuery` into a request of your API and its answer into rows with a total.

The wrapper does not depend on a skin. It works with any registered skin of Table, Bro; the skins for Angular are
Angular Material (`@table-bro/angular-material`), Vanilla Bootstrap (`@table-bro/bootstrap`) and Vanilla HTML
(`@table-bro/native`).

## Install with an AI coding agent

`<table-bro-ng>` is the table that the agent adds to an Angular project: a pixel-perfect Material data table with
search, paging, sorting and row details. Tell your AI assistant to use Table, Bro, or add its MCP server to Claude Code,
Cursor or Codex: the agent installs the packages, generates the table, its setup and its cells from one request, and
checks the result.

```sh
claude mcp add --scope project table-bro -- npx -y @table-bro/mcp@1.4.0
```

The setup for Cursor, Codex and VS Code is in the README of
[`@table-bro/mcp`](https://github.com/table-bro/table-bro/tree/main/packages/mcp) and on [MCP
server](https://table-bro.com/docs/ai/mcp-server). Docs: [Getting started](https://table-bro.com/docs/getting-started),
[Docs](https://table-bro.com/docs), [Material Design](https://table-bro.com/docs/design/material-design).

## Install manually

```sh
npm install @table-bro/core @table-bro/angular
```

Add a skin: `@table-bro/angular-material` for Angular Material, or `@table-bro/bootstrap` or `@table-bro/native`. The
README of the skin gives its CSS and its registration, `provideTableBroMatSkin()` for Angular Material.

## Use

```ts
import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                     from '@table-bro/angular';
import type {BroCol, BroConfig, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  description: string;
  price: number;
}

@Component({
  selector: 'app-orders',
  template: `<table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"></table-bro-ng>`,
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

  rows = signal<Order[]>([
    {description: 'Modern Cotton Chair', price: 100},
    {description: 'Awesome Concrete Ball', price: 200}
  ]);

  conf = signal<BroConfig>({skin: 'mat', toolbarTitle: 'Orders'});
}
```

During Angular server-side rendering `<table-bro-ng>` prerenders the table in its loading state with the same template:
[Angular SSR](https://table-bro.com/docs/ssr/angular).

### The server mode

With `server: true` the table sorts, filters and pages nothing itself: it gives every gesture of the user as a
`query`, and the page answers with the rows and the total. The page loads the first page itself:

```ts
import {ChangeDetectionStrategy, Component, signal} from '@angular/core';

import {TableBroNg}                               from '@table-bro/angular';
import type {BroCol, BroConfig, BroQuery, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  description: string;
  price: number;
}

@Component({
  selector: 'app-orders',
  template: `
    <table-bro-ng [cols]="cols()" [rows]="rows()" [conf]="conf()"
                  [total]="total()" [rowsToAppend]="rowsToAppend()"
                  [loading]="loading()" [failed]="failed()"
                  (query)="onQueryTable($event)"></table-bro-ng>`,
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

  conf = signal<BroConfig>({skin: 'mat', server: true, pageSize: 10});

  rows = signal<Order[] | undefined>(undefined);
  rowsToAppend = signal<Order[] | undefined>(undefined);
  total = signal<number>(0);
  loading = signal<boolean>(false);
  failed = signal<boolean>(false);

  private lastQuery?: BroQuery<Order>;
  private loadedQuery = '';

  constructor() {
    this.onQueryTable({page: 1, pageSize: 10});
  }

  async onQueryTable(query: BroQuery<Order>) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    this.lastQuery = query;
    this.loading.set(true);

    try {
      const {rows, total} = await loadOrders(query); // your API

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
}
```

## Inputs

| Input | Meaning |
| --- | --- |
| `cols`, `conf` | Columns and config of the table. The element takes them only at `configure`, so a new value creates a new table. |
| `rows` | An array replaces the rows, `[]` shows an empty state. Without a value (`undefined` or `null`, as before the first value of an `async` pipe) the table keeps what it shows. |
| `loading` | `true` shows the loading state of a table without rows, or a refresh over the rows it shows. |
| `failed` | `true` shows the failed state. A page of the server mode that fails keeps the loaded pages, and the button Retry sends its `query` again. Bind `loading` too: its end with `failed` still `true` shows a second failure. |
| `total` | The total number of rows on the server. It is read together with `rows` or `rowsToAppend`, as one delivery. |
| `rowsToAppend` | The rows of the next page or of a larger page size, for the last `query`. |
| `filter` | The filters of the page outside the table, for example of a filter drawer. The table takes a new value as a change of its own filters. |
| `emptyState` | The state for empty `rows`: `'not-found'` for an empty answer to a query with filters. |
| `tableId` | The `id` of the `<table-bro>` element. |
| `theme` | The theme of this table: `'light'`, `'dark'` or `'auto'`. |

## Outputs

| Output | Meaning |
| --- | --- |
| `query` | The load intent of the server mode as a `BroQuery`: page, page size, filters and sort. One gesture gives one query. |
| `action` | Every other action of the `bro-action` event: custom cells, toolbar, paginator, the selection and the context menu of the rows. |

## Methods

Since 1.4.0 the component, as `viewChild.required(TableBroNg)` gives it, has two methods of the `<table-bro>` element:

| Method | Meaning |
| --- | --- |
| `selectRows(rows)` | Selects rows in place of the selection of a table with `rowSelection`, `[]` clears it. |
| `showToast(toast)` | Shows a toast in the line of the paginator, as `{text: '2 orders were deleted', action: {buttonTitle: 'Undo', eventType: 'orders-restore'}}`. `null` hides it. |

A new `cols` or `conf` creates a new table without the selection of the previous one, and `action` tells it by
`bro-selection-change` with empty `rows`.

## Methods

The answers of the page to the actions of the editing, on the component by `viewChild.required(TableBroNg)`. Since 1.4.0.

| Method | Meaning |
| --- | --- |
| `openRowDraft()` | Opens the draft of a new row, as the button of the toolbar with `events.rowAddOpenEvent` does |
| `addRow(row)` | Adds the row that the server saved, after the action `bro-row-add` |
| `rejectEdit(edit, errors, message)` | Takes back an edit that the server refused: the cell shows its previous value and the error |
| `rejectRow(errors, message)` | Keeps the draft open with the errors of the server by the fields, or with a message for an error of no field |
| `setRowState(row, state, message)` | `'loading'` shows the progress under a row while the server deletes it, `'idle'` ends it after a failed request |
| `removeRow(row)` | Takes a row out of the table, as after the server deleted it |
| `removeRows(rows)` | Takes several rows out of the table together, as the selected ones (since 1.5.0) |
| `updateRow(row, previousRow)` | Shows a row in the place of another one, as the previous row after an edit that the server refused |

## Contracts

`BroFacade`, `BroServerFacade` describe the wrapper; `BroContainer`, `BroServerContainer` describe the page
component that feeds it. `BroService` and `BroServerPage` describe the service of the page that turns a `BroQuery`
into a request of your API and its answer into rows with a total.

## Build

```sh
npm run build:angular
```

The root of the repository builds the package into `dist/table-bro.angular`.

## License

MIT
