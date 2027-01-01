// The skin is registered before the tables
import './skin';
// The server of the examples with server-side data
import './server';

import {type Component, createApp, h} from 'vue';
import {VApp}                         from 'vuetify/components/VApp';

import {vuetify} from './vuetify';

// The example of the address, as ?example=multi-row-selection: each has its folder
const example = new URLSearchParams(location.search).get('example') ?? 'multi-row-selection';
const features = import.meta.glob('./*/skin.ts');
const components = import.meta.glob<{default: Component}>('./*/*Table.vue');

await features[`./${example}/skin.ts`]?.();

const [load] = Object.entries(components).filter(([file]) => file.startsWith(`./${example}/`)).map(([, module]) => module);
const {default: Example} = await load();

createApp(() => h(VApp, () => h(Example))).use(vuetify).mount('#app');
