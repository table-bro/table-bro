import {ChangeDetectionStrategy, Component, inject, output} from '@angular/core';
import {takeUntilDestroyed}                                 from '@angular/core/rxjs-interop';
import {FormBuilder, ReactiveFormsModule}                   from '@angular/forms';

import {MatButtonModule}    from '@angular/material/button';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule}     from '@angular/material/input';

import type {OrderFilters} from './orders';

@Component({
  selector: 'app-order-filters',
  template: `
    <form [formGroup]="form">
      <mat-form-field style="width: 100%">
        <mat-label>Price from</mat-label>
        <input matInput type="number" name="priceFrom" formControlName="priceFrom">
      </mat-form-field>

      <mat-form-field style="width: 100%">
        <mat-label>Price to</mat-label>
        <input matInput type="number" name="priceTo" formControlName="priceTo">
      </mat-form-field>

      <button matButton type="button" (click)="form.reset()">Clear</button>
    </form>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,

    MatButtonModule,
    MatFormFieldModule,
    MatInputModule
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
