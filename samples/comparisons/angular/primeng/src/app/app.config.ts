import {type ApplicationConfig, provideBrowserGlobalErrorListeners} from '@angular/core';

import {definePreset}   from '@primeuix/themes';
import Aura             from '@primeuix/themes/aura';
import {providePrimeNG} from 'primeng/config';

// PrimeNG in its default theme, Aura, as its Getting started sets it up, with the palette violet of Aura as the primary
// color instead of emerald, as the section Primary of its Theming sets up another palette: the violet of the site
const AuraViolet = definePreset(Aura, {
  semantic: {
    primary: {
      50: '{violet.50}',
      100: '{violet.100}',
      200: '{violet.200}',
      300: '{violet.300}',
      400: '{violet.400}',
      500: '{violet.500}',
      600: '{violet.600}',
      700: '{violet.700}',
      800: '{violet.800}',
      900: '{violet.900}',
      950: '{violet.950}'
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    providePrimeNG({theme: {preset: AuraViolet}})
  ]
};
