import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowSelection} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowSelection())
  ]
};
