import type {BroCellElement} from '@table-bro/core';
import {BroVuetifyElement}   from '@table-bro/vue-vuetify';

import {h} from 'vue';

import type {Order} from './orders';
import OrderSwitch  from './OrderSwitch.vue';

/** The element of the cell, to which the table gives the row and the column: BroVuetifyElement renders it in a Vue root with the Vuetify of your application. */
class BroCellSwitch extends BroVuetifyElement implements BroCellElement<Order> {
  row!: Order;

  protected content() {
    return h(OrderSwitch, {order: this.row});
  }
}

customElements.define('bro-cell-switch', BroCellSwitch);
