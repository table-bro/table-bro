import type {BroCol, BroConfig, BroRow} from '@table-bro/core';
import failDark                         from '@table-bro/core/dist/lottie/mat/dark/fail.json?url';
import loadingDark                      from '@table-bro/core/dist/lottie/mat/dark/loading.json?url';
import noDataDark                       from '@table-bro/core/dist/lottie/mat/dark/no-data.json?url';
// The bundler gives the address of each file
import fail    from '@table-bro/core/dist/lottie/mat/fail.json?url';
import loading from '@table-bro/core/dist/lottie/mat/loading.json?url';
import noData  from '@table-bro/core/dist/lottie/mat/no-data.json?url';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

export const cols: BroCol<Order>[] = [
  {title: 'Description', name: 'description'},
  {title: 'Price', name: 'price', dataType: 'number', className: 'bro-col_text-right'}
];

export const conf: BroConfig<Order> = {
  skin: 'm3-svelte',
  toolbarTitle: 'Orders',
  components: {
    state: {
      fontIcon: false, // the skin shows the icons of a font by default
      lottie: true,
      lottieHTML: iconSrc => `<lottie-player autoplay mode="normal" src="${iconSrc}"></lottie-player>`,
      states: {
        loading: [loading, 'Loading'],
        'no-data': [noData, 'No data'],
        'not-found': [noData, 'No records found'],
        fail: [fail, 'Failed']
      },
      statesDark: {
        loading: [loadingDark, 'Loading'],
        'no-data': [noDataDark, 'No data'],
        'not-found': [noDataDark, 'No records found'],
        fail: [failDark, 'Failed']
      }
    }
  }
};
