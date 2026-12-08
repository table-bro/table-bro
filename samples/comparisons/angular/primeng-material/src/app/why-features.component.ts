import {ChangeDetectionStrategy, Component, inject, signal} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';

import type {BroServerContainer}          from '@table-bro/angular';
import type {BroCol, BroConfig, BroQuery} from '@table-bro/core';

import {catchError, EMPTY, Subject, switchMap} from 'rxjs';

import type {Feature}                       from './features';
import {type FeatureExtra, FeaturesService} from './features.service';
import {WhyPrimengMaterialTableComponent}   from './why-primeng-material-table.component';

/**
 * The page of a table of the comparison. It feeds the table of a library through the facade of Table, Bro, the inputs
 * and the query of <table-bro-ng>, and loads the pages of its queries from the emulated server of the home page. The code is the
 * same for every library: only the tag of the table differs.
 */
@Component({
  selector: 'app-why-features',
  template: `
    <app-why-primeng-material-table class="d-block" [cols]="cols()" [rows]="rows()" [conf]="conf()"
                                    [total]="total()" [loading]="loading()" [failed]="failed()"
                                    (query)="onQueryTable($event)"></app-why-primeng-material-table>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    WhyPrimengMaterialTableComponent
  ]
})
export class WhyFeaturesComponent implements BroServerContainer<Feature, FeatureExtra> {
  cols = signal<BroCol<Feature>[]>([
    {title: 'No.', name: 'no'},
    {title: 'Feature', name: 'featureName', html: true},
    {title: 'Category', name: 'category'},
    {title: 'Done', name: 'done'}
  ]);

  rows = signal<Feature[] | undefined>(undefined);
  conf = signal<BroConfig<Feature>>({server: true, pageSize: 5});
  total = signal<number>(0);
  loading = signal<boolean>(true);
  failed = signal<boolean>(false);

  private service = inject(FeaturesService);

  /** The queries of the table: a newer one cancels the older one, as on the home page. */
  private queries = new Subject<BroQuery<Feature, FeatureExtra>>();

  constructor() {
    this.initTable();
  }

  initTable() {
    this.queries.pipe(
      switchMap(query => this.service.loadPage(query).pipe(
        // A failed load shows the fail state of the table
        catchError(() => {
          this.rows.set([]);
          this.total.set(0);
          this.loading.set(false);
          this.failed.set(true);

          return EMPTY;
        })
      )),
      takeUntilDestroyed()
    ).subscribe(({rows, total}) => {
      this.rows.set(rows);
      this.total.set(total);
      this.loading.set(false);
      this.failed.set(false);
    });
  }

  onQueryTable(query: BroQuery<Feature, FeatureExtra>) {
    this.loading.set(true);
    this.queries.next(query);
  }
}
