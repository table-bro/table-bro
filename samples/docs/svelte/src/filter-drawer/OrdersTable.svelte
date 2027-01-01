<script lang="ts">
  import {onMount} from 'svelte';

  import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

  import OrderFiltersForm from './OrderFiltersForm.svelte';
  import {cols, conf, type OrderFilters, orders} from './orders';

  let table: TableBroHTMLElement;

  onMount(() => table.configure({cols, rows: orders, conf}));

  // Your filters go to the table
  const onFilters = (filters: OrderFilters) => dispatchAction(table, events.filtersFilterEvent, filters);
</script>

<table-bro-filter-drawer-container skin="m3-svelte">
  <table-bro bind:this={table}></table-bro>
  <div slot="filters"><OrderFiltersForm {onFilters} /></div>
</table-bro-filter-drawer-container>
