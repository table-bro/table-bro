import type {Order} from './orders';

// Your API
export async function loadOrders(): Promise<Order[]> {
  const response = await fetch('/api/orders');

  if (!response.ok) {
    throw new Error(`The server answered ${response.status}`);
  }

  return response.json();
}
