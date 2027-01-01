<script setup lang="ts">
import {onMounted, ref, useTemplateRef} from 'vue';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from '../orders';

const table = useTemplateRef<TableBroHTMLElement>('table');
const price50Plus = ref(false);

onMounted(() => table.value!.configure({cols, rows: orders, conf}));

// Your filters go to the table
function onPrice50Plus() {
  const filters: OrderFilters = {price50Plus: price50Plus.value};

  dispatchAction(table.value!, events.filtersFilterEvent, filters);
}
</script>

<template>
  <label><input type="checkbox" role="switch" v-model="price50Plus" @change="onPrice50Plus"> Price $50+</label>
  <table-bro ref="table"></table-bro>
</template>
