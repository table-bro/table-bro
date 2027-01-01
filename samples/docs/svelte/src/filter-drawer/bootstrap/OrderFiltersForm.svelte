<script lang="ts">
  import type {OrderFilters} from '../orders';

  const {onFilters}: {onFilters: (filters: OrderFilters) => void} = $props();

  let from = $state<number | null>(null);
  let to = $state<number | null>(null);

  // A cleared field goes as an empty value
  const change = () => onFilters({priceFrom: from ?? undefined, priceTo: to ?? undefined});

  function clear() {
    from = null;
    to = null;
    change();
  }
</script>

<form oninput={change}>
  <p><label>Price from <input type="number" name="priceFrom" class="form-control" bind:value={from}></label></p>
  <p><label>Price to <input type="number" name="priceTo" class="form-control" bind:value={to}></label></p>
  <button type="button" onclick={clear}>Clear</button>
</form>
