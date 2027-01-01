// The skin is registered before the tables
import './skin';
// The server of the examples with server-side data
import './server';

import CssBaseline      from '@suid/material/CssBaseline';
import {ThemeProvider}  from '@suid/material/styles';
import type {Component} from 'solid-js';
import {render}         from 'solid-js/web';

import {theme} from './theme';

// The example of the address, as ?example=multi-row-selection: each has its folder
const example = new URLSearchParams(location.search).get('example') ?? 'multi-row-selection';
const features = import.meta.glob('./*/skin.ts');
const components = import.meta.glob<Record<string, Component>>('./*/*Table.tsx');

await features[`./${example}/skin.ts`]?.();

const [load] = Object.entries(components).filter(([file]) => file.startsWith(`./${example}/`)).map(([, module]) => module);
const [Example] = Object.values(await load());

render(() => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <Example />
  </ThemeProvider>
), document.getElementById('app')!);
