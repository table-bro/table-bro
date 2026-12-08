import {ChangeDetectionStrategy, Component, computed, effect, input, linkedSignal, output, signal} from '@angular/core';
import {FormsModule}                                                                               from '@angular/forms';

import type {BroServerFacade}             from '@table-bro/angular';
import type {BroCol, BroConfig, BroQuery} from '@table-bro/core';

import {ChevronDown}                                      from '@primeicons/angular/chevron-down';
import {ChevronRight}                                     from '@primeicons/angular/chevron-right';
import {FilterSlash}                                      from '@primeicons/angular/filter-slash';
import {Inbox}                                            from '@primeicons/angular/inbox';
import {Search}                                           from '@primeicons/angular/search';
import {Spinner}                                          from '@primeicons/angular/spinner';
import {AvatarModule}                                     from 'primeng/avatar';
import {ButtonModule}                                     from 'primeng/button';
import {CheckboxModule}                                   from 'primeng/checkbox';
import {IconFieldModule}                                  from 'primeng/iconfield';
import {InputIconModule}                                  from 'primeng/inputicon';
import {InputTextModule}                                  from 'primeng/inputtext';
import {LabelModule}                                      from 'primeng/label';
import {SelectModule}                                     from 'primeng/select';
import {type Table, type TableLazyLoadEvent, TableModule} from 'primeng/table';
import {TagModule}                                        from 'primeng/tag';
import {ToggleSwitchModule}                               from 'primeng/toggleswitch';

import type {Feature, FeatureFilter} from './features';
import type {FeatureExtra}           from './features.service';
import {WhyFeatureDetailsComponent}  from './why-feature-details.component';

/**
 * The Features table of the home page built with the Table of PrimeNG and the components of PrimeNG only, each part as an example
 * of their documentation shows it: lazy loading, sorting, the global search and the column filters, the paginator, row
 * expansion, the loading mask and the empty state of the Table; Avatar, Tag and ToggleSwitch in the cells.
 *
 * The component is the facade of Table, Bro for the Table: it takes the inputs of <table-bro-ng>, the columns, the rows
 * of the page, the configuration, the total and the states, and gives its query. The headers come from the columns, as
 * in Dynamic Columns, and the cells take the components of PrimeNG by the name of the column. The lazy load event of
 * the Table, with the page, the sort, the global search and the filters of the columns, makes the query.
 */
@Component({
  selector: 'app-why-primeng-table',
  templateUrl: './why-primeng-table.component.html',
  styleUrl: './why-primeng-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,

    AvatarModule,
    ButtonModule,
    CheckboxModule,
    ChevronDown,
    ChevronRight,
    FilterSlash,
    IconFieldModule,
    Inbox,
    InputIconModule,
    InputTextModule,
    LabelModule,
    Search,
    SelectModule,
    Spinner,
    TableModule,
    TagModule,
    ToggleSwitchModule,

    WhyFeatureDetailsComponent
  ]
})
export class WhyPrimengTableComponent implements BroServerFacade<Feature> {
  /* The inputs and the outputs of <table-bro-ng> */
  cols = input.required<BroCol<Feature>[]>();
  rows = input<Feature[] | undefined | null>();
  conf = input.required<BroConfig<Feature>>();
  total = input<number>();
  loading = input<boolean>(false);
  /** The Table has no fail state in its examples: a failed query comes without rows, and the empty state shows. */
  failed = input<boolean>(false);
  query = output<BroQuery<Feature, FeatureExtra>>();

  /** The categories of the filter of the column Category, as in the Filter Drawer of the home page. */
  categories: string[] = ['Basics', 'Design', 'Details', 'Filtering', 'AI'];
  /** The page sizes of the paginator of the home page. */
  pageSizeOptions: number[] = [5, 10, 15, 20, 25, 50, 100];

  /** The page, the sort, the search and the filters of the columns, from the lazy load event of the table. */
  filter = signal<FeatureFilter>({});
  first = signal(0);
  pageSize = linkedSignal<number>(() => this.conf().pageSize ?? 5);
  sort = signal<BroQuery<Feature>['sort']>(undefined);

  /** The text of the search field, as in Filter Advanced: its Clear Filters button empties it. */
  searchValue = '';

  /** The details of the expanded rows by the name of the feature: undefined while they load, no key for a collapsed row. */
  details = signal<Record<string, Feature | undefined>>({});

  /** The letter of the icon of the first category, as on the home page. */
  private categoryLetters: Record<string, string> = {'AI': 'A', 'Basics': 'B', 'Design': 'D', 'Details': 'D', 'Filtering': 'F'};

  /** The query of the table: the same query again, as the Table sends it, goes out once. */
  private broQuery = computed<BroQuery<Feature, FeatureExtra>>(() => ({
    page: Math.floor(this.first() / this.pageSize()) + 1,
    pageSize: this.pageSize(),
    sort: this.sort(),
    filter: this.filter()
  }), {equal: (a, b) => JSON.stringify(a) === JSON.stringify(b)});

  constructor() {
    // The query goes out at once and after each change of it, as the query of <table-bro-ng>
    effect(() => this.query.emit(this.broQuery()));
  }

  /**
   * The page, the sort, the search and the filters of the columns go to the query. The Table sends them after the
   * delay of its filters and shows the first page when they change.
   *
   * @param event the lazy load event of the table
   */
  onLazyLoad(event: TableLazyLoadEvent) {
    const field = event.sortField as keyof Feature | undefined;
    const globalFilter = Array.isArray(event.globalFilter) ? event.globalFilter.join(' ') : event.globalFilter;

    this.first.set(event.first ?? 0);
    this.pageSize.set(event.rows ?? this.pageSize());
    this.sort.set(field && event.sortOrder ? {keys: {[field]: {direction: event.sortOrder > 0 ? 'asc' : 'desc'}}, order: [field]} : undefined);
    this.filter.set({
      search: globalFilter || undefined,
      featureName: this.filterValue<string>(event, 'featureName') || undefined,
      category: this.filterValue<string>(event, 'category') || undefined,
      serverSide: this.filterValue<boolean>(event, 'serverSide') !== false
    });
  }

  /**
   * The details of an expanded row load: its toggler spins until they come.
   *
   * @param feature the feature of the expanded row
   */
  onRowExpand(feature: Feature) {
    this.details.update(details => ({...details, [feature.featureName]: undefined}));
  }

  /**
   * The details of a row have come from the server, as on the home page.
   *
   * @param feature the feature with its description
   */
  onDetailsLoaded(feature: Feature) {
    this.details.update(details => ({...details, [feature.featureName]: feature}));
  }

  /**
   * A collapsed row forgets its details: the next expand loads them again, as on the home page.
   *
   * @param feature the feature of the collapsed row
   */
  onRowCollapse(feature: Feature) {
    this.details.update(details => {
      const rest = {...details};

      delete rest[feature.featureName];

      return rest;
    });
  }

  /**
   * The server still loads the details of an expanded row: its toggler shows a spinning icon, as the toggler of the
   * example Tree Lazy does while the children of a node load.
   *
   * @param feature the feature of the row
   */
  detailsLoading(feature: Feature): boolean {
    const details = this.details();

    return feature.featureName in details && !details[feature.featureName];
  }

  /**
   * The button of the empty state clears the table, with its filters, and the search as the Clear Filters button of
   * Filter Advanced does.
   *
   * @param table the table
   */
  clear(table: Table) {
    table.clear();
    this.searchValue = '';
  }

  /**
   * The letter of the icon of the first category of a feature.
   *
   * @param feature the feature of the row
   */
  categoryLetter(feature: Feature): string {
    return this.categoryLetters[feature.category[0]] ?? feature.category[0][0];
  }

  /**
   * The value of the filter of a column in a lazy load event: column filters send a list of constraints per field.
   *
   * @param event the lazy load event of the table
   * @param field the field of the column
   */
  private filterValue<T>(event: TableLazyLoadEvent, field: string): T | undefined {
    const meta = event.filters?.[field];
    const value = (Array.isArray(meta) ? meta[0] : meta)?.value as T | null | undefined;

    return value ?? undefined;
  }
}
