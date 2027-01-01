import {type ApplicationConfig, inject, Injector, provideAppInitializer} from '@angular/core';
import {createCustomElement}                                             from '@angular/elements';

import {provideTableBroMatSkin} from '@table-bro/angular-material';

import {BroCellSwitchComponent} from './bro-cell-switch.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(),
    // The cell is a Custom Element with the input row
    provideAppInitializer(() => customElements.define('bro-cell-switch', createCustomElement(BroCellSwitchComponent, {injector: inject(Injector)})))
  ]
};
