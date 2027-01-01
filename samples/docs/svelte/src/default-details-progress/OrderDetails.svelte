<script lang="ts">
  import {untrack} from 'svelte';

  import type {Order} from './orders';

  const {order, server, onProgress}: {order: Order; server: boolean; onProgress: (progress: number) => void} = $props();

  let progress = $state(untrack(() => server) ? 0 : 1);

  // The table learns of the progress once the component has rendered: at 1 it opens the details with their content
  $effect(() => {
    if (!server) {
      return;
    }

    if (progress > 0) {
      onProgress(progress);
    }

    if (progress < 1) {
      // Emulates the loading of the details: your server logic reports its progress from 0 to 1
      const timer = setTimeout(() => progress = Math.min(1, progress + 0.2), 400);

      return () => clearTimeout(timer);
    }
  });
</script>

{#if progress === 1}<div>Some details here: {order.description}</div>{/if}
