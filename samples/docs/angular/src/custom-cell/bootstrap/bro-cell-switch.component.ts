import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

import type {BroCellElement, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
  paid: boolean;
}

@Component({
  template: `
    <input type="checkbox" role="switch" [checked]="row.paid">`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BroCellSwitchComponent implements BroCellElement<Order> {
  @Input() row!: Order;
}
