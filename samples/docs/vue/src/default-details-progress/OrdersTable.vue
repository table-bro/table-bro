<script setup lang="ts">
import {onMounted, useTemplateRef} from 'vue';

import type {TableBroHTMLElement} from '@table-bro/core';

import {cols, conf, orders} from './orders';

const table = useTemplateRef<TableBroHTMLElement>('table');

onMounted(() => table.value!.configure({cols, rows: orders, conf}));
</script>

<template>
  <table-bro ref="table"></table-bro>
</template>
