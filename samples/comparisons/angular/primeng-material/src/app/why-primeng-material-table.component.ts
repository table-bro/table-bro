import {ChangeDetectionStrategy, Component, effect, inject, input, linkedSignal, output, signal, viewChild} from '@angular/core';
import {takeUntilDestroyed}                                                                                 from '@angular/core/rxjs-interop';
import {FormControl, ReactiveFormsModule}                                                                   from '@angular/forms';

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
import {MatToolbarModule}                   from '@angular/material/toolbar';
import type {BroServerFacade}               from '@table-bro/angular';
import type {BroCol, BroConfig, BroQuery}   from '@table-bro/core';

import {TableModule, type TableRowExpandEvent} from 'primeng/table';
import {debounceTime}                          from 'rxjs';

import {type FeatureFilters, FeatureFiltersComponent} from './feature-filters.component';
import type {Feature, FeatureFilter}                  from './features';
import type {FeatureExtra}                            from './features.service';
import {WhyFeatureDetailsComponent}                   from './why-feature-details.component';

/**
 * The Features table of the home page built with the Table of PrimeNG and the components of Angular Material in it and around
 * it, each in the form that the examples of the docs of its library show: the filter field, the sort headers, the
 * paginator, the chips, the slide toggle, the icons and the spinner of Angular Material, connected to the queries of
 * the emulated server by the code of the page. While the details of a row load, its toggler shows the Progress Spinner
 * of Angular Material in the size of its icon. The drawer of the filters has the header and the form of the filter
 * drawer of Table, Bro on the home page.
 *
 * The component is the facade of Table, Bro for the table: it takes the inputs of <table-bro-ng>, the columns, the rows
 * of the page, the configuration, the total and the states, and gives its query. The headers come from the columns, as
 * in Dynamic Columns of PrimeNG, and the cells take the components of Angular Material by the name of the column. The
 * sort headers, the paginator, the filter field and the filters of the drawer make the query.
 */
@Component({
  selector: 'app-why-primeng-material-table',
  templateUrl: './why-primeng-material-table.component.html',
  styleUrl: './why-primeng-material-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,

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
    MatToolbarModule,

    TableModule,

    FeatureFiltersComponent,
    WhyFeatureDetailsComponent
  ]
})
export class WhyPrimengMaterialTableComponent implements BroServerFacade<Feature> {
  /* The inputs and the outputs of <table-bro-ng> */
  cols = input.required<BroCol<Feature>[]>();
  rows = input<Feature[] | undefined | null>();
  conf = input.required<BroConfig<Feature>>();
  total = input<number>();
  loading = input<boolean>(false);
  /** The Table has no fail state in its examples: a failed query comes without rows, and the empty state shows. */
  failed = input<boolean>(false);
  query = output<BroQuery<Feature, FeatureExtra>>();

  private liveAnnouncer = inject(LiveAnnouncer);

  /** The form of the filter drawer of Table, Bro. */
  private featureFilters = viewChild.required(FeatureFiltersComponent);

  /** The letter of the icon of the first category of a feature at the left of its name, as in the table of Table, Bro. */
  readonly categoryLetters: Record<string, string> = {
    'AI': 'A',
    'Basics': 'B',
    'Design': 'D',
    'Details': 'D',
    'Filtering': 'F'
  };

  /** The page sizes of the paginator of the home page. */
  readonly pageSizeOptions: number[] = [5, 10, 15, 20, 25, 50, 100];

  /** The search of the caption. */
  readonly search = new FormControl<string>('', {nonNullable: true});
  /** The filters of the form of the drawer. */
  readonly drawerFilter = signal<FeatureFilters>({serverSide: true});

  /** The details of the expanded rows by the name of the feature: undefined while they load. */
  readonly details = signal<Record<string, Feature | undefined>>({});

  /** The page, the sort and the filters of the query of the table. */
  readonly broQuery = linkedSignal<BroQuery<Feature, FeatureExtra>>(() => ({page: 1, pageSize: this.conf().pageSize ?? 5, filter: {serverSide: true}}));

  constructor() {
    // The query goes out at once and after each change of it, as the query of <table-bro-ng>
    effect(() => this.query.emit(this.broQuery()));

    // The search starts from the first page
    this.search.valueChanges.pipe(
      debounceTime(300),
      takeUntilDestroyed()
    ).subscribe(() => this.applyFilter());
  }

  /**
   * The filters of the drawer: the first page with them.
   *
   * @param filters the filters of the form of the drawer
   */
  onChangeFilter(filters: FeatureFilters): void {
    this.drawerFilter.set(filters);
    this.applyFilter();
  }

  /** Clears the search and the fields of the drawer of the filters: the action of the empty state. */
  onClearSearchAndFilters(): void {
    this.search.setValue('');
    this.featureFilters().onClearFilters();
  }

  /**
   * Another page or page size of the paginator.
   *
   * @param event the page event of the paginator
   */
  onPage(event: PageEvent): void {
    this.broQuery.update(query => ({...query, page: event.pageIndex + 1, pageSize: event.pageSize}));
  }

  /**
   * The details of an expanded row load: its toggler shows the spinner until they come.
   *
   * @param event the expand event of the table
   */
  onRowExpand(event: TableRowExpandEvent<Feature>): void {
    this.details.update(details => ({...details, [event.data.featureName]: undefined}));
  }

  /**
   * The details of a row have come from the server.
   *
   * @param feature the feature with its description
   */
  onDetailsLoaded(feature: Feature): void {
    this.details.update(details => ({...details, [feature.featureName]: feature}));
  }

  /**
   * Another sort of the sort headers: the first page in the new order.
   *
   * @param sort the column and the direction, or none
   */
  onSort(sort: Sort): void {
    // The announcement of the sort, as the sorting example of Angular Material makes it
    if (sort.direction) {
      this.liveAnnouncer.announce(`Sorted ${sort.direction}ending`);
    } else {
      this.liveAnnouncer.announce('Sorting cleared');
    }

    const field = sort.active as keyof Feature;

    this.broQuery.update(query => ({
      ...query,
      page: 1,
      sort: sort.direction ? {keys: {[field]: {direction: sort.direction}}, order: [field]} : undefined
    }));
  }

  /** Asks for the first page with the search and the filters of the drawer, when they have changed. */
  private applyFilter(): void {
    const {featureName, category, serverSide} = this.drawerFilter();
    const filter: FeatureFilter = {search: this.search.value || undefined, featureName, category, serverSide};
    const current = <FeatureFilter>(this.broQuery().filter ?? {});

    // The form of the drawer sends its first filters, the ones of the first query, too
    if ((Object.keys({...filter, ...current}) as (keyof FeatureFilter)[]).every(key => filter[key] === current[key])) {
      return;
    }

    this.broQuery.update(query => ({...query, page: 1, filter}));
  }
}
