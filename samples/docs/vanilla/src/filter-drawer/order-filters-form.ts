import type {OrderFilters} from './orders';

/**
 * The form of the filters.
 * @param onFilters - gets the filters after each change
 */
export function orderFiltersForm(onFilters: (filters: OrderFilters) => void): HTMLFormElement {
  const form = document.createElement('form');

  form.innerHTML = `
    <p><label>Price from <input type="number" name="priceFrom" class="form-control"></label></p>
    <p><label>Price to <input type="number" name="priceTo" class="form-control"></label></p>
    <button type="button">Clear</button>`;

  // A cleared field goes as an empty value
  const change = () => {
    const {priceFrom, priceTo} = Object.fromEntries(new FormData(form));

    onFilters({priceFrom: priceFrom ? Number(priceFrom) : undefined, priceTo: priceTo ? Number(priceTo) : undefined});
  };

  form.addEventListener('input', change);
  form.querySelector('button')!.addEventListener('click', () => {
    form.reset();
    change();
  });

  return form;
}
