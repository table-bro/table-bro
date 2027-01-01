<script setup lang="ts">
import {onMounted, ref, useTemplateRef} from 'vue';
import {VSwitch} from 'vuetify/components/VSwitch';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, type OrderFilters, orders} from './orders';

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
  <VSwitch label="Price $50+" color="primary" hide-details v-model="price50Plus" @update:model-value="onPrice50Plus" />
  <table-bro ref="table"></table-bro>
</template>
