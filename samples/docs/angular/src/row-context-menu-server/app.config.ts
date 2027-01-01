import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowContextMenu, withRowSelection} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowContextMenu(), withRowSelection())
  ]
};
