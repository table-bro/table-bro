<script setup lang="ts">
import {onMounted, onUnmounted, ref, watch} from 'vue';

import type {Order} from './orders';

const {order, server, onProgress} = defineProps<{order: Order; server: boolean; onProgress: (progress: number) => void}>();

const progress = ref(server ? 0 : 1);

let timer: ReturnType<typeof setInterval>;

// The table learns of the progress once the component has rendered: at 1 it opens the details with their content
watch(progress, value => onProgress(value), {flush: 'post'});

// Emulates the loading of the details: your server logic reports its progress from 0 to 1
onMounted(() => {
  if (server) {
    timer = setInterval(() => {
      progress.value = Math.min(1, progress.value + 0.2);

      if (progress.value === 1) {
        clearInterval(timer);
      }
    }, 400);
  }
});

onUnmounted(() => clearInterval(timer));
</script>

<template>
  <div v-if="progress === 1">Some details here: {{ order.description }}</div>
</template>
