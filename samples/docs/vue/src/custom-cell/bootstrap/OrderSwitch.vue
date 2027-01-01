<script setup lang="ts">
import type {Order} from '../orders';

const {order} = defineProps<{order: Order}>();
</script>

<template>
  <input type="checkbox" role="switch" :checked="order.paid">
</template>
