import {svelte}          from '@sveltejs/vite-plugin-svelte';
import {defineConfig}    from 'vite';
import {functionsMixins} from 'vite-plugin-functions-mixins';

// M3 Svelte publishes its components as their sources: Svelte compiles them, and the plugin of M3 Svelte the mixins and
// the functions of their CSS
export default defineConfig({
  plugins: [
    svelte(),
    functionsMixins({deps: ['m3-svelte']})
  ]
});
