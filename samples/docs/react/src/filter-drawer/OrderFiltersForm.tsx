import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import {useState} from 'react';

import type {OrderFilters} from './orders';

export function OrderFiltersForm({onFilters}: {onFilters: (filters: OrderFilters) => void}) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // A cleared field goes as an empty value
  function change(from: string, to: string) {
    setFrom(from);
    setTo(to);
    onFilters({priceFrom: from ? Number(from) : undefined, priceTo: to ? Number(to) : undefined});
  }

  return (
    <>
      <TextField fullWidth margin="dense" type="number" name="priceFrom" label="Price from" value={from} onChange={({target}) => change(target.value, to)} />
      <TextField fullWidth margin="dense" type="number" name="priceTo" label="Price to" value={to} onChange={({target}) => change(from, target.value)} />
      <Button onClick={() => change('', '')}>Clear</Button>
    </>
  );
}
