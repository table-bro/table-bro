import type {BroQuery} from '@table-bro/core';

import type {Order} from './orders';

// Your API
async function post<T>(action: string, body: unknown): Promise<T> {
  const response = await fetch(`/api/orders/${action}`, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});

  if (!response.ok) {
    throw new Error(`The server answered ${response.status}`);
  }

  return response.json();
}

export const loadOrders = (query: BroQuery<Order>): Promise<{rows: Order[]; total: number}> => post('search', query);

export const deleteOrders = (ids: number[]): Promise<void> => post('delete', {ids});

export const restoreOrders = (ids: number[]): Promise<void> => post('restore', {ids});
