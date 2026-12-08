import {ChangeDetectionStrategy, Component, computed, effect, inject, input, linkedSignal, output, signal} from '@angular/core';

import {LiveAnnouncer}                      from '@angular/cdk/a11y';
import {MatButtonModule}                    from '@angular/material/button';
import {MatChipsModule}                     from '@angular/material/chips';
import {MatFormFieldModule}                 from '@angular/material/form-field';
import {MatIconModule}                      from '@angular/material/icon';
import {MatInputModule}                     from '@angular/material/input';
import {MatPaginatorModule, type PageEvent} from '@angular/material/paginator';
import {MatProgressSpinnerModule}           from '@angular/material/progress-spinner';
import {MatSidenavModule}                   from '@angular/material/sidenav';
import {MatSlideToggleModule}               from '@angular/material/slide-toggle';
import {MatSortModule, type Sort}           from '@angular/material/sort';
import {MatTableModule}                     from '@angular/material/table';
import {MatToolbarModule}                   from '@angular/material/toolbar';
import type {BroServerFacade}               from '@table-bro/angular';
import type {BroCol, BroConfig, BroQuery}   from '@table-bro/core';

import {type FeatureFilters, FeatureFiltersComponent} from './feature-filters.component';
import type {Feature, FeatureFilter}                  from './features';
import type {FeatureExtra}                            from './features.service';
import {WhyFeatureDetailsComponent}                   from './why-feature-details.component';

/**
 * The Features table of the home page built with the table of Angular Material, mat-table, and its own components only, in the
 * form that the examples of its documentation show them: the server side as "Table retrieving data through HTTP", the
 * Filter field as "Data table with sorting, pagination, and filtering", the row details as "Table with expandable rows"
 * (they open once the server has loaded them), and the drawer of the filters as "Sidenav with configurable mode", with
 * the header and the form of the Filter Drawer of the home page.
 *
 * The component is the facade of Table, Bro for the table: it takes the inputs of <table-bro-ng>, the columns, the rows
 * of the page, the configuration, the total and the states, and gives its query. The headers come from the columns,
 * the cells take the components of Angular Material by the name of the column. The sort, the paginator, the Filter field
 * and the filters of the drawer make the query; the page that answers it comes in the rows.
 */
@Component({
  selector: 'app-why-mat-table',
  templateUrl: './why-mat-table.component.html',
  styleUrl: './why-mat-table.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatSidenavModule,
    MatSlideToggleModule,
    MatSortModule,
    MatTableModule,
    MatToolbarModule,

    FeatureFiltersComponent,
    WhyFeatureDetailsComponent
  ]
})
export class WhyMatTableComponent implements BroServerFacade<Feature> {
  /* The inputs and the outputs of <table-bro-ng> */
  cols = input.required<BroCol<Feature>[]>();
  rows = input<Feature[] | undefined | null>();
  conf = input.required<BroConfig<Feature>>();
  total = input<number>();
  loading = input<boolean>(false);
  failed = input<boolean>(false);
  query = output<BroQuery<Feature, FeatureExtra>>();

  /** The rows of the page: none while a query loads, as the table of the examples shows the loading. */
  protected readonly data = computed<Feature[]>(() => this.loading() ? [] : this.rows() ?? []);
  /** The columns of the facade and the toggle of the details of "Table with expandable rows". */
  protected readonly displayedColumns = computed<string[]>(() => [...this.cols().map(col => col.name!), 'expand']);
  protected readonly pageSizeOptions: number[] = [5, 10, 15, 20, 25];

  protected readonly pageSize = linkedSignal<number>(() => this.conf().pageSize ?? 5);
  protected readonly sort = signal<Sort>({active: '', direction: ''});
  /** Another sort, search or filter starts from the first page. */
  protected readonly pageIndex = linkedSignal<unknown, number>({
    source: () => [this.sort(), this.search(), this.filter()],
    computation: () => 0
  });

  /** The feature with open details, one at a time as in the example of expandable rows. */
  protected readonly expandedFeature = signal<Feature | null>(null);
  /** The details that have loaded, with the description: they stay while the details close. */
  protected readonly loadedFeature = signal<Feature | null>(null);

  private readonly liveAnnouncer = inject(LiveAnnouncer);

  /**
   * The filters of the form of the drawer, the form of the home page: the server-side features on by default. The same values
   * again, as the first filters that the form reports, make no new query.
   */
  private readonly filter = signal<FeatureFilter>({serverSide: true}, {
    equal: (a, b) => a.featureName === b.featureName && a.category === b.category && a.serverSide === b.serverSide
  });

  /** The value of the Filter field of the examples of the table: the search of the home page. */
  private readonly search = signal<string>('');

  /** The query of the table: the page, the sort, the search and the filters. */
  private readonly broQuery = computed<BroQuery<Feature, FeatureExtra>>(() => {
    const {active, direction} = this.sort();
    const field = <keyof Feature>active;

    return {
      page: this.pageIndex() + 1,
      pageSize: this.pageSize(),
      sort: direction ? {keys: {[field]: {direction}}, order: [field]} : undefined,
      filter: {...this.filter(), search: this.search() || undefined}
    };
  });

  constructor() {
    // The query goes out at once and after each change of it, as the query of <table-bro-ng>
    effect(() => this.query.emit(this.broQuery()));
  }

  /**
   * The value of the Filter field, as the examples of the table apply it.
   *
   * @param event the keyup event of the field
   */
  protected applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;

    this.search.set(filterValue.trim().toLowerCase());
  }

  /**
   * The filters of the form of the drawer, debounced by the form.
   *
   * @param filters the feature name, the category and the server-side features
   */
  protected onFilter(filters: FeatureFilters) {
    this.filter.set({featureName: filters.featureName, category: filters.category, serverSide: filters.serverSide});
  }

  /**
   * Whether the details of a feature are open.
   *
   * @param feature the feature of the row
   */
  protected isExpanded(feature: Feature): boolean {
    return this.expandedFeature() === feature;
  }

  /**
   * The details of a feature that have loaded, with its description; null while they load.
   *
   * @param feature the feature of the row
   */
  protected loadedDetails(feature: Feature): Feature | null {
    const loaded = this.loadedFeature();

    return (loaded?.featureName === feature.featureName) ? loaded : null;
  }

  /**
   * Opens the details of a feature, which load their data, or closes them.
   *
   * @param feature the feature of the row
   */
  protected toggle(feature: Feature) {
    const expanded: Feature | null = this.isExpanded(feature) ? null : feature;

    this.expandedFeature.set(expanded);

    if (expanded) {
      this.loadedFeature.set(null);
    }
  }

  /**
   * Another sort, announced for assistive technology as the example "Table with sorting" does.
   *
   * @param sortState the column and the direction of the sort
   */
  protected onSort(sortState: Sort) {
    this.sort.set(sortState);

    if (sortState.direction) {
      this.liveAnnouncer.announce(`Sorted ${sortState.direction}ending`);
    } else {
      this.liveAnnouncer.announce('Sorting cleared');
    }
  }

  /**
   * Another page or page size of the paginator.
   *
   * @param event the page index and the page size
   */
  protected onPage(event: PageEvent) {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }
}
