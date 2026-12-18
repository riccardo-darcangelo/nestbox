import { Account } from './models';

// Order accounts by a saved id order; ids missing from `order` keep their original
// relative position at the end. Pure so the sidebar can unit-test the merge.
export function orderAccounts(accounts: Account[], order: string[]): Account[] {
  const rank = new Map(order.map((id, i) => [id, i] as const));
  return accounts
    .map((acc, i) => ({ acc, key: rank.get(acc.id) ?? order.length + i }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.acc);
}

// Move `fromId` into the slot occupied by `toId`, returning a new order.
export function reorder(order: string[], fromId: string, toId: string): string[] {
  if (fromId === toId) return order;
  const without = order.filter((id) => id !== fromId);
  const at = without.indexOf(toId);
  if (at === -1) return order;
  return [...without.slice(0, at), fromId, ...without.slice(at)];
}

// Toggle membership of `id` in a list (the set of collapsed accounts).
export function toggle(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}
