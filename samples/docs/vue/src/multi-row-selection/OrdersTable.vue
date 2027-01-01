<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
let rows = orders;
let previous = orders; // the orders before the last deletion, for Undo

onMounted(() => table.value!.configure({cols, rows, conf}));

// Output: the actions of the table and of your buttons
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order>>) {
  if (action === 'bro-selection-change') {
    console.log('Selected orders', data?.rows);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    previous = rows;
    // The deleted rows leave the selection by themselves
    rows = rows.filter(({id}) => !deleted.has(id));
    table.value!.replaceRows(rows);
    table.value!.showToast({text: `${deleted.size} deleted`, action: {buttonTitle: 'Undo', eventType: 'orders-restore'}});
  } else if (action === 'orders-restore') {
    rows = previous;
    table.value!.replaceRows(rows);
  }
}
</script>

<template>
  <table-bro ref="table" @bro-action="onAction"></table-bro>
</template>
