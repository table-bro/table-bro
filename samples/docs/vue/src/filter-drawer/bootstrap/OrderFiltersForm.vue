<script setup lang="ts">
import {ref} from 'vue';

import type {OrderFilters} from '../orders';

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
  <form @input="change">
    <p><label>Price from <input type="number" name="priceFrom" class="form-control" v-model="from"></label></p>
    <p><label>Price to <input type="number" name="priceTo" class="form-control" v-model="to"></label></p>
    <button type="button" @click="clear">Clear</button>
  </form>
</template>
