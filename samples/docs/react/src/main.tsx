// The skin is registered before the tables
import './skin';
// The server of the examples with server-side data
import './server';

import CssBaseline                       from '@mui/material/CssBaseline';
import {ThemeProvider}                   from '@mui/material/styles';
import {type ComponentType, StrictMode}  from 'react';
import {createRoot}                      from 'react-dom/client';

import {theme} from './theme';

// The example of the address, as ?example=multi-row-selection: each has its folder
const example = new URLSearchParams(location.search).get('example') ?? 'multi-row-selection';
const features = import.meta.glob('./*/skin.ts');
const components = import.meta.glob<Record<string, ComponentType>>('./*/*Table.tsx');

await features[`./${example}/skin.ts`]?.();

const [load] = Object.entries(components).filter(([file]) => file.startsWith(`./${example}/`)).map(([, module]) => module);
const [Example] = Object.values(await load());

createRoot(document.getElementById('app')!).render(
  <StrictMode>
    <ThemeProvider theme={theme} defaultMode="light">
      <CssBaseline />
      <Example />
    </ThemeProvider>
  </StrictMode>
);
