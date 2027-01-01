import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {OrderDetailsComponent} from '../order-details.component';

export const appConfig: ApplicationConfig = {
  providers: [
    // The details are a Custom Element with the inputs row and server
    provideAppInitializer(() => customElements.define('bro-cell-details', createCustomElement(OrderDetailsComponent, {injector: inject(Injector)})))
  ]
};
