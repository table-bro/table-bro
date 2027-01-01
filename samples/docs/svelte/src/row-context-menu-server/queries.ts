import type {BroQuery, TableBroHTMLElement} from '@table-bro/core';

import {loadOrders} from './api';
import type {Order} from './orders';

/** Gives the table the rows of its queries: a page, a sort or a search. */
export function orderQueries(table: () => TableBroHTMLElement) {
  let lastQuery: BroQuery<Order> = {page: 1, pageSize: 5};
  let loadedQuery = '';

  async function load(query: BroQuery<Order> = lastQuery, replace = false) {
    const queryKey = JSON.stringify([query.filter, query.sort]);

    lastQuery = query;
    table().setState(loadedQuery ? 'refreshing' : 'loading');

    try {
      const {rows, total} = await loadOrders(query);

      if (query !== lastQuery) {
        return; // a newer query came while this one loaded
      }

      // Other filters or another sort replace the rows, the next pages of the same query add to them
      if (replace || queryKey !== loadedQuery) {
        loadedQuery = queryKey;
        table().replaceRows(rows, {total});
      } else {
        table().appendRows(rows, {total});
      }

      table().setState('idle');
    } catch {
      if (query === lastQuery) {
        table().setState('fail');
      }
    }
  }

  return {
    load,
    /** The first page again after a change on the server, with the same sort and search. */
    reload: () => load({...lastQuery, page: 1}, true)
  };
}
