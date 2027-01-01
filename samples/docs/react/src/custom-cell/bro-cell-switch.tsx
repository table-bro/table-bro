import Switch from '@mui/material/Switch';

import type {BroCellElement} from '@table-bro/core';
import {BroMuiElement} from '@table-bro/react-mui';

import type {Order} from './orders';

/** The element of the cell, to which the table gives the row and the column: BroMuiElement renders it in a React root with the theme of your application. */
class BroCellSwitch extends BroMuiElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return <Switch defaultChecked={this.row.paid} />;
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
