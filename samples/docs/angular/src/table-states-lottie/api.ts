import type {BroRow} from '@table-bro/core';

export interface Order extends BroRow {
  id: number;
  description: string;
  price: number;
}

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(`The server answered ${response.status}`);
  }

  return response.json();
}
