<script lang="ts">
  import {onMount} from 'svelte';

  import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

  import {deleteOrders, restoreOrders} from './api';
  import {cols, conf, type Order, type OrderAction} from './orders';
  import {orderQueries} from './queries';

  let table: TableBroHTMLElement;
  let deleted: number[] = []; // the ids of the last deletion, for Undo
  const queries = orderQueries(() => table);

  onMount(() => {
    table.configure({cols, conf});
    queries.load();
  });

  // Output: the actions of the table and of your buttons
  async function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
    if (action === 'orders-delete' && data?.rows) {
      deleted = data.rows.map(({id}) => id);

      // The rows stay selected under the progress until the server has deleted them
      table.setState('refreshing');
      await deleteOrders(deleted);
      await queries.reload();
      table.selectRows([]);
      table.showToast({text: `${deleted.length} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
    } else if (action === 'orders-restore') {
      await restoreOrders(deleted);
      await queries.reload();
    } else if (action === 'bro-filters-server-loaded') {
      queries.load(data);
    }
  }
</script>

<table-bro bind:this={table} onbro-action={onAction}></table-bro>
