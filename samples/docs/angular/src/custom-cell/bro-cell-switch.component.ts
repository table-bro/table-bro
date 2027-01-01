import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

import {MatSlideToggle}              from '@angular/material/slide-toggle';
import type {BroCellElement, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

@Component({
  template: `
    <mat-slide-toggle [hideIcon]="true" [checked]="row.paid"></mat-slide-toggle>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatSlideToggle
  ]
})
export class BroCellSwitchComponent implements BroCellElement<Order> {
  @Input() row!: Order;
}
