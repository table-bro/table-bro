<script lang="ts">
  import {Button, TextField} from 'm3-svelte';

  import type {OrderFilters} from './orders';

  const {onFilters}: {onFilters: (filters: OrderFilters) => void} = $props();

  let from = $state('');
  let to = $state('');

  // A cleared field goes as an empty value
  const change = () => onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});

  function clear() {
    from = '';
    to = '';
    change();
  }
</script>

<form style="display: grid; gap: 1rem" oninput={change}>
  <TextField label="Price from" name="priceFrom" inputmode="numeric" bind:value={from} />
  <TextField label="Price to" name="priceTo" inputmode="numeric" bind:value={to} />
  <Button variant="text" onclick={clear}>Clear</Button>
</form>
