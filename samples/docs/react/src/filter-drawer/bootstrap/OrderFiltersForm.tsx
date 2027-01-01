import {useRef} from 'react';

import type {OrderFilters} from '../orders';

export function OrderFiltersForm({onFilters}: {onFilters: (filters: OrderFilters) => void}) {
  const form = useRef<HTMLFormElement>(null);

  // A cleared field goes as an empty value
  function change() {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form.current!));

    onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  }

  function clear() {
    form.current!.reset();
    change();
  }

  return (
    <form ref={form} onInput={change}>
      <p><label>Price from <input type="number" name="priceFrom" className="form-control" /></label></p>
      <p><label>Price to <input type="number" name="priceTo" className="form-control" /></label></p>
      <button type="button" onClick={clear}>Clear</button>
    </form>
  );
}
