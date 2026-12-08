import {type ApplicationConfig, inject, Injector, provideAppInitializer, provideBrowserGlobalErrorListeners} from '@angular/core';
import {createCustomElement}                                                                                 from '@angular/elements';

import {MatIconRegistry}                                               from '@angular/material/icon';
import {provideTableBroMatSkin, withSwitch, withTags, withToolbarMenu} from '@table-bro/angular-material';

import {registerDemoSkins}       from './demo-skin';
import {FeatureDetailsComponent} from './feature-details.component';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // The table has tags, switches and the menu of the toolbar
    provideTableBroMatSkin(withTags(), withSwitch(), withToolbarMenu()),
    // After the skin mat: the skin with a Filters button, a sample menu and the states of Lottie, and the details of a feature
    provideAppInitializer(() => {
      // The ligature icons, of the skin mat too, are Material Symbols Rounded, the current set of Material
      inject(MatIconRegistry).setDefaultFontSetClass('material-symbols-rounded', 'mat-ligature-font');

      registerDemoSkins();

      customElements.define('bro-feature-details', createCustomElement(FeatureDetailsComponent, {injector: inject(Injector)}));
    })
  ]
};
