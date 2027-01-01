<script lang="ts">
  import {Switch} from 'm3-svelte';
  import {onMount} from 'svelte';

  import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

  import {cols, conf, type OrderFilters, orders} from './orders';

  let table: TableBroHTMLElement;
  let price50Plus = $state(false);

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  function onPrice50Plus() {
    const filters: OrderFilters = {price50Plus};

    dispatchAction(table, events.filtersFilterEvent, filters);
  }
</script>

<label style="display: inline-flex; align-items: center; gap: .75rem">
  <Switch bind:checked={price50Plus} onchange={onPrice50Plus} />
  Price $50+
</label>
<table-bro bind:this={table}></table-bro>
