import {fileURLToPath} from 'node:url';

import {defineConfig, mergeConfig} from 'vite';

import specs from '../../vitest.config';

const file = (path: string) => fileURLToPath(new URL(path, import.meta.url));

// The page of the selection of rows in every skin: npx vite stand/row-selection --port 4220. The packages from their
// sources, compiled as for the unit specs, and the CSS of their builds
export default defineConfig(mergeConfig({plugins: specs.plugins, resolve: specs.resolve}, {
  root: file('.'),
  cacheDir: file('../../node_modules/.vite-row-selection'),
  server: {fs: {allow: [file('../..')]}}
}));
