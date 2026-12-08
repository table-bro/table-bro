import {Component, inject} from '@angular/core';

import {MatIconRegistry} from '@angular/material/icon';

import {WhyFeaturesComponent} from './why-features.component';

@Component({
  selector: 'app-root',
  template: '<app-why-features></app-why-features>',
  imports: [
    WhyFeaturesComponent
  ]
})
export class App {
  constructor() {
    // The icons of the table are Material Symbols, as on table-bro.com
    inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-rounded', 'mat-ligature-font');
  }
}
