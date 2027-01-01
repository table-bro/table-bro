import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withTags} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    provideTableBroMatSkin(withTags({texts: {empty: 'No tags'}}))
  ]
};
