import {ChangeDetectionStrategy, Component} from '@angular/core';

import {WhyFeaturesComponent} from './why-features.component';

/**
 * The Features table of the home page of Table, Bro built with the table of Angular Material, mat-table, and its own
 * components only, for the comparison of Angular data tables on table-bro.com.
 */
@Component({
  selector: 'app-root',
  template: '<app-why-features></app-why-features>',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    WhyFeaturesComponent
  ]
})
export class App {
}
