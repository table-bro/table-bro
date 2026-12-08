import {type ApplicationConfig, provideBrowserGlobalErrorListeners} from '@angular/core';

import Aura             from '@primeuix/themes/aura';
import {providePrimeNG} from 'primeng/config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The default theme of PrimeNG, as its Getting started sets it up
    providePrimeNG({theme: {preset: Aura}})
  ]
};
