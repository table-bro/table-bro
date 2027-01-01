<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import {cols, conf} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

// The table shows Loading until its rows come
onMounted(() => {
  table.value!.configure({cols, conf});
  loadOrders().then(rows => table.value!.replaceRows(rows), () => table.value!.setState('fail'));
});
</script>

<template>
  <table-bro ref="table"></table-bro>
</template>
