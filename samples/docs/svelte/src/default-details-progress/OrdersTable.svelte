<script lang="ts">
  import {onMount} from 'svelte';

  import type {TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, orders} from './orders';

  let table: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));
</script>

<table-bro bind:this={table}></table-bro>
