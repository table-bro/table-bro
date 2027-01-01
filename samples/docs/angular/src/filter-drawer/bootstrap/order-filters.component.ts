import {ChangeDetectionStrategy, Component, inject, output} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule}                   from '@angular/forms';

import type {OrderFilters} from '../orders';

@Component({
  selector: 'app-order-filters',
  template: `
    <form [formGroup]="form">
      <p><label>Price from <input type="number" class="form-control" formControlName="priceFrom" name="priceFrom"></label></p>
      <p><label>Price to <input type="number" class="form-control" formControlName="priceTo" name="priceTo"></label></p>
      <button type="button" (click)="form.reset()">Clear</button>
    </form>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule
  ]
})
export class OrderFiltersComponent {
  changeFilters = output<OrderFilters>();

  form = inject(FormBuilder).group({
    priceFrom: <number | null>null,
    priceTo: <number | null>null
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(({priceFrom, priceTo}) => {
      this.changeFilters.emit({priceFrom: priceFrom ?? undefined, priceTo: priceTo ?? undefined});
    });
  }
}
