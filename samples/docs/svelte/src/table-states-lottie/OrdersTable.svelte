<script lang="ts">
  import {onMount} from 'svelte';

  import type {TableBroHTMLElement} from '@table-bro/core';

  import {loadOrders} from './api';
  import {cols, conf} from './orders';

  let table: TableBroHTMLElement;

  // The table shows Loading until its rows come
  onMount(() => {
    table.configure({cols, conf});
    loadOrders().then(rows => table.replaceRows(rows), () => table.setState('fail'));
  });
</script>

<table-bro bind:this={table}></table-bro>
