import '@angular/compiler';

import '../../src/styles.scss';
import '../../../packages/skins/angular-material/dist/table-bro.material.min.css';

import {createApplication} from '@angular/platform-browser';

import {provideTableBroMatSkin, withRowContextMenu, withRowSelection, withToolbarMenu} from '../../../packages/skins/angular-material/src/public-api';

/** The skin takes the theme of the application of Angular. */
export async function prepare(): Promise<void> {
  await createApplication({providers: [provideTableBroMatSkin(withRowSelection(), withRowContextMenu(), withToolbarMenu())]});
}
