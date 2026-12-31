import 'vuetify/styles';

import '../../../packages/skins/vue-vuetify/dist/table-bro.vue-vuetify.min.css';

import {createVuetify} from 'vuetify';

import {setVuetify, withRowContextMenu, withRowSelection} from '../../../packages/skins/vue-vuetify/js/index';

export function prepare(dark: boolean): void {
  setVuetify(createVuetify({theme: {defaultTheme: dark ? 'dark' : 'light'}}));
  document.body.classList.add('v-theme--' + (dark ? 'dark' : 'light'));
  withRowSelection();
  withRowContextMenu();
}
