import Switch from '@suid/material/Switch';

import type {BroCellElement} from '@table-bro/core';
import {BroSuidElement} from '@table-bro/solid-suid';

import type {Order} from './orders';

/** The element of the cell, to which the table gives the row and the column: BroSuidElement renders it in a Solid root with the theme of your application. */
class BroCellSwitch extends BroSuidElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return <Switch defaultChecked={this.row.paid} />;
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
