import type {ApplicationConfig} from '@angular/core';

import {provideTableBroMatSkin, withTags} from '@table-bro/angular-material';

export const appConfig: ApplicationConfig = {
  providers: [
    // The tags of the skin, with the text of a cell without items
    provideTableBroMatSkin(withTags({texts: {empty: 'No tags'}}))
  ]
};
