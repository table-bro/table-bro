import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withRowSelection} from '@table-bro/angular-material';

// The other skins: import {withRowSelection} from '@table-bro/react-mui', and call withRowSelection() before the first table
export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withRowSelection())
  ]
};
