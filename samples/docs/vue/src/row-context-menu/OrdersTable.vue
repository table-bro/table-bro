<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
let rows = orders;

onMounted(() => table.value!.configure({cols, rows, conf}));

// Output: the actions of the table and of your menu
function onAction({detail: {action, data}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy' && data) {
    navigator.clipboard.writeText(data.row.description);
  } else if (action === 'orders-delete' && data?.rows) {
    const deleted = new Set(data.rows.map(({id}) => id));

    rows = rows.filter(({id}) => !deleted.has(id));
    table.value!.replaceRows(rows);
  }
}
</script>

<template>
  <table-bro ref="table" @bro-action="onAction"></table-bro>
</template>
