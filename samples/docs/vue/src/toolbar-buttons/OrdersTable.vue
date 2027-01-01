<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {BroActionDetail, TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type Order, type OrderAction, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
let rows = orders;

onMounted(() => table.value!.configure({cols, rows, conf}));

// Output: the actions of the table, of your buttons and of your menu
function onAction({detail: {action}}: CustomEvent<BroActionDetail<Order, OrderAction>>) {
  if (action === 'orders-copy') {
    navigator.clipboard.writeText(rows.map(({description}) => description).join('\n'));
  } else if (action === 'orders-discount') {
    rows = rows.map(row => ({...row, price: row.price - 1}));
    table.value!.replaceRows(rows);
  } else if (action === 'orders-clear') {
    rows = [];
    table.value!.replaceRows(rows);
  }
}
</script>

<template>
  <table-bro ref="table" @bro-action="onAction"></table-bro>
</template>
