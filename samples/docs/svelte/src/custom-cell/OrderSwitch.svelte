<script lang="ts">
  import {Switch} from 'm3-svelte';

  import type {Order} from './orders';

  const {order}: {order: Order} = $props();
</script>

<label><Switch checked={order.paid} /></label>
