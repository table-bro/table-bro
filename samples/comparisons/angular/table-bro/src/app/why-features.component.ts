import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';

import type {BroServerContainer}                                                                 from '@table-bro/angular';
import {TableBroFilterDrawerContainerNg}                                                         from '@table-bro/angular-material';
import {type BroCol, type BroConfig, type BroEmptyState, type BroFilters, type BroQuery, events} from '@table-bro/core';

import {catchError, EMPTY, map, Subject, switchMap} from 'rxjs';

import {type FeatureFilters, FeatureFiltersComponent} from './feature-filters.component';
import type {Feature}                                 from './features';
import {type FeatureExtra, FeaturesService}           from './features.service';

/**
 * The page of a table of the comparison. It feeds <table-bro-filter-drawer-container-ng>, the table of Table, Bro with
 * the Filter Drawer of Angular Material, through its facade, the inputs and the query of <table-bro-ng>, and loads the
 * pages of its queries from the emulated server of the home page. The code is the one of the pages of the other tables
 * of the comparison, with what Table, Bro asks more: the Custom Elements of the cells and the details in the columns
 * and the configuration, the filters of the application in the drawer, the next pages of a query in rowsToAppend, and
 * the first query, which the page makes itself.
 */
@Component({
  selector: 'app-why-features',
  template: `
    <!-- The filters lie outside of the table: the table with mat-drawer of the skin mat -->
    <table-bro-filter-drawer-container-ng tableId="table-main-demo" [cols]="cols()" [rows]="rows()" [conf]="conf()"
                                          [total]="total()" [rowsToAppend]="rowsToAppend()" [emptyState]="emptyState()"
                                          [loading]="loading()" [failed]="failed()" [filter]="filter()"
                                          (query)="onQueryTable($event)">
      <app-feature-filters (changeFilter)="onFilter($event)"></app-feature-filters>
    </table-bro-filter-drawer-container-ng>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    TableBroFilterDrawerContainerNg,

    FeatureFiltersComponent
  ]
})
export class WhyFeaturesComponent implements BroServerContainer<Feature> {
  cols = signal<BroCol<Feature>[]>([
    {
      title: 'No.',
      name: 'no',
      className: 'bro-col_text-left bro-cell-number',
      html: true,
      component: {
        attrs: {
          value: (col, row) => `<strong>${row.no}</strong>`
        }
      }
    }, {
      title: 'Feature',
      name: 'featureName',
      className: 'bro-table-features_name',
      html: true, // the feature names hold <code>, <small>, and links
      component: {
        attrs: {
          // The value of the cell carries the first category: the page draws its icon at the left of the name
          'data-category': (col, row) => row.category[0]
        }
      }
    }, {
      title: 'Category',
      name: 'category',
      className: 'bro-table-features_category',
      component: {
        selector: 'bro-mat-tags'
      }
    }, {
      title: 'Done',
      name: 'done',
      className: 'bro-table-features_status',
      component: {
        selector: 'bro-mat-slide-toggle',
        attrs: {
          checked: (col, row) => row.done
        }
      }
    }, {
      title: '',
      className: 'bro-table-features_details',
      component: {
        selector: 'bro-details-button',
        attrs: {
          title: 'Details',
          name: events.detailsToggleEvent
        },
        event: 'action'
      }
    }
  ]);

  rows = signal<Feature[] | undefined>(undefined);
  conf = signal<BroConfig<Feature>>({
    skin: 'mat',
    toolbarTitle: 'Features',
    server: true,
    pageSize: 5,
    rowCounter: false,
    rowDetailsComponent: 'bro-feature-details',
    rowDetailsIsland: false,
    rowDetailsServer: true
  });

  total = signal<number>(0);
  rowsToAppend = signal<Feature[] | undefined>(undefined);
  loading = signal<boolean>(true);
  failed = signal<boolean>(false);

  emptyState = signal<BroEmptyState | undefined>(undefined);
  /** The filters of the form in the drawer: the drawer gives them to the query. */
  filter = signal<BroFilters<Feature> | undefined>(undefined);

  private service = inject(FeaturesService);

  /** The number of the rows of the last query that the table has. */
  private loadedCount: number = 0;
  /** The filters and the sort of the rows that the table has: another query starts from the first page. */
  private loadedQuery: string = '';
  /** The queries of the table: a newer one cancels the older one, as on the home page. */
  private queries = new Subject<BroQuery<Feature, FeatureExtra>>();

  constructor() {
    this.initTable();
  }

  initTable() {
    this.queries.pipe(
      switchMap(query => this.service.loadPage(query).pipe(
        map(page => ({query, page})),
        // A failed load shows the fail state of the table
        catchError(() => {
          this.loading.set(false);
          this.failed.set(true);

          return EMPTY;
        })
      )),
      takeUntilDestroyed()
    ).subscribe(({query, page: {rows, total}}) => {
      const queryKey: string = JSON.stringify([query.filter, query.sort]);
      const start: number = (query.page - 1) * query.pageSize;

      this.total.set(total);
      this.loading.set(false);
      this.failed.set(false);

      // Other filters or another sort give the first page anew; a next page or a larger page size of the same query adds
      // the rows that the table does not have yet
      if (queryKey !== this.loadedQuery) {
        this.loadedQuery = queryKey;
        this.loadedCount = rows.length;
        this.emptyState.set('not-found');
        this.rows.set(rows);
      } else if (start + rows.length > this.loadedCount) {
        this.rowsToAppend.set(rows.slice(Math.max(0, this.loadedCount - start)));
        this.loadedCount = start + rows.length;
      }
    });

    // Table, Bro asks for the next pages: the first one comes from the page
    this.onQueryTable({page: 1, pageSize: 5});
  }

  onQueryTable(query: BroQuery<Feature>) {
    // The drawer gives the filters of the form as the form makes them: a category and the server-side features
    this.queries.next(<BroQuery<Feature, FeatureExtra>>query);
  }

  /**
   * The filters of the form in the drawer.
   *
   * @param filters the feature name, the category and the server-side features
   */
  onFilter(filters: FeatureFilters) {
    this.filter.set(<BroFilters<Feature>>filters);
  }
}
