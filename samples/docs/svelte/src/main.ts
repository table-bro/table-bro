// The skin is registered before the tables
import './skin';

import {type Component, mount} from 'svelte';

// The example of the address, as ?example=multi-row-selection: each has its folder
const example = new URLSearchParams(location.search).get('example') ?? 'multi-row-selection';
const features = import.meta.glob('./*/skin.ts');
const components = import.meta.glob<{default: Component}>('./*/*Table.svelte');

await features[`./${example}/skin.ts`]?.();

const [load] = Object.entries(components).filter(([file]) => file.startsWith(`./${example}/`)).map(([, module]) => module);

mount((await load()).default, {target: document.getElementById('app')!});
