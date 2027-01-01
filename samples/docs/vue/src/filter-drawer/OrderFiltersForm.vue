<script setup lang="ts">
import {ref} from 'vue';
import {VBtn} from 'vuetify/components/VBtn';
import {VTextField} from 'vuetify/components/VTextField';

import type {OrderFilters} from './orders';

const emit = defineEmits<{filters: [filters: OrderFilters]}>();

const from = ref('');
const to = ref('');

// A cleared field goes as an empty value
const change = () => emit('filters', {priceFrom: from.value ? Number(from.value) : undefined, priceTo: to.value ? Number(to.value) : undefined});

function clear() {
  from.value = '';
  to.value = '';
  change();
}
</script>

<template>
  <VTextField type="number" name="priceFrom" label="Price from" v-model="from" @update:model-value="change" />
  <VTextField type="number" name="priceTo" label="Price to" v-model="to" @update:model-value="change" />
  <VBtn variant="text" @click="clear">Clear</VBtn>
</template>
