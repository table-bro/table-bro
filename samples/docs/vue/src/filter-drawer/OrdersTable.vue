<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import {dispatchAction, events, type TableBroHTMLElement} from '@table-bro/core';

import OrderFiltersForm from './OrderFiltersForm.vue';
import {cols, conf, type OrderFilters, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

onMounted(() => table.value!.configure({cols, rows: orders, conf}));

// Your filters go to the table
const onFilters = (filters: OrderFilters) => dispatchAction(table.value!, events.filtersFilterEvent, filters);
</script>

<template>
  <table-bro-filter-drawer-container skin="vuetify">
    <table-bro ref="table"></table-bro>
    <div v-bind="{slot: 'filters'}"><OrderFiltersForm @filters="onFilters" /></div>
  </table-bro-filter-drawer-container>
</template>
