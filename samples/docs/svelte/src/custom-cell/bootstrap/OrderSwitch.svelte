<script lang="ts">
  import type {Order} from '../orders';

  const {order}: {order: Order} = $props();
</script>

<input type="checkbox" role="switch" checked={order.paid}>
