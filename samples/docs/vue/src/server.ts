// Emulates your server, which the examples with a file api.ts call: it answers the requests to /api/orders in the
// browser, so the project runs without a backend. An application does not need it
import type {BroQuery, BroRow} from '@table-bro/core';

interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

const names = [
  'Ergonomic Steel Chair', 'Handcrafted Wooden Table', 'Sleek Granite Lamp', 'Gorgeous Bronze Watch', 'Modern Fresh Salad', 'Refined Plastic Keyboard',
  'Practical Rubber Shoes', 'Small Concrete Gloves', 'Licensed Frozen Pizza', 'Rustic Cotton Shirt', 'Ergonomic Steel Desk', 'Handcrafted Wooden Shelf'
];
const all: Order[] = names.map((description, index) => ({id: index + 1, description, price: 13 + index * 7}));
const deleted = new Set<number>();

/** The page of the orders for a query of the table: its search, its sort and its page. */
function search({page, pageSize, filter, sort}: BroQuery<Order>): {rows: Order[]; total: number} {
  const text = (filter?.search ?? '').toLowerCase();
  const rows = all.filter(({id, description}) => !deleted.has(id) && description.toLowerCase().includes(text));

  for (const key of ['description', 'price'] as const) {
    const direction = sort?.keys[key]?.direction;

    if (direction) {
      rows.sort((a, b) => (a[key] < b[key] ? -1 : 1) * (direction === 'asc' ? 1 : -1));
    }
  }

  return {rows: rows.slice((page - 1) * pageSize, page * pageSize), total: rows.length};
}

/** The answer of the server to a request of api.ts. */
function answer(action: string | undefined, body: string): unknown {
  if (!action) {
    return all;
  }

  if (action === 'search') {
    return search(JSON.parse(body));
  }

  JSON.parse(body).ids.forEach((id: number) => action === 'delete' ? deleted.add(id) : deleted.delete(id));

  return {};
}

const browserFetch = window.fetch;

window.fetch = async (input, init) => {
  const request = (typeof input === 'string') ? /^\/api\/orders(?:\/(\w+))?$/.exec(input) : null;

  if (!request) {
    return browserFetch(input, init);
  }

  const action: string | undefined = request[1];

  // The time of the network: the table shows its states meanwhile, the animation of Loading longer
  await new Promise(resolve => setTimeout(resolve, action ? 500 : 2000));

  return Response.json(answer(action, String(init?.body)));
};
