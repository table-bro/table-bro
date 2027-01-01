import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowContextMenu, withRowSelection} from '@table-bro/angular-material';

// The menu works without withRowSelection() too: then it is always for one row
export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowContextMenu(), withRowSelection())
  ]
};
