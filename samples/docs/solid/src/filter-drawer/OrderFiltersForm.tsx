import Button from '@suid/material/Button';
import TextField from '@suid/material/TextField';
import {createSignal} from 'solid-js';

import type {OrderFilters} from './orders';

export function OrderFiltersForm(props: {onFilters: (filters: OrderFilters) => void}) {
  const [from, setFrom] = createSignal('');
  const [to, setTo] = createSignal('');

  // A cleared field goes as an empty value
  function change(from: string, to: string) {
    setFrom(from);
    setTo(to);
    props.onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});
  }

  return (
    <>
      <TextField fullWidth margin="dense" type="number" name="priceFrom" label="Price from" value={from()} onChange={(_, value) => change(value, to())} />
      <TextField fullWidth margin="dense" type="number" name="priceTo" label="Price to" value={to()} onChange={(_, value) => change(from(), value)} />
      <Button onClick={() => change('', '')}>Clear</Button>
    </>
  );
}
