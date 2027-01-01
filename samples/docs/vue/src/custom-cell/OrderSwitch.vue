<script setup lang="ts">
import {VSwitch} from 'vuetify/components/VSwitch';

import type {Order} from './orders';

const {order} = defineProps<{order: Order}>();
</script>

<template>
  <VSwitch :model-value="order.paid" density="compact" hide-details />
</template>
