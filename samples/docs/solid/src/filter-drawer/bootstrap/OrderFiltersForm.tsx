import type {OrderFilters} from '../orders';

export function OrderFiltersForm(props: {onFilters: (filters: OrderFilters) => void}) {
  let form!: HTMLFormElement;

  // A cleared field goes as an empty value
  function change() {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form));

    props.onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  }

  function clear() {
    form.reset();
    change();
  }

  return (
    <form ref={form} onInput={change}>
      <p><label>Price from <input type="number" name="priceFrom" class="form-control" /></label></p>
      <p><label>Price to <input type="number" name="priceTo" class="form-control" /></label></p>
      <button type="button" onClick={clear}>Clear</button>
    </form>
  );
}
