import { describe, it, expect } from 'vitest';
import { orderAccounts, reorder, toggle } from './account-layout';
import { Account } from './models';

const acc = (id: string): Account => ({
  id, email: id + '@x', displayName: id, color: '#000',
  imapHost: '', imapPort: 993, smtpHost: '', smtpPort: 465, authKind: 'password', unread: 0,
});

describe('account-layout', () => {
  it('orders by saved order and appends unknowns in original order', () => {
    const accounts = [acc('a'), acc('b'), acc('c')];
    expect(orderAccounts(accounts, ['c', 'a']).map((x) => x.id)).toEqual(['c', 'a', 'b']);
  });

  it('keeps original order when nothing is saved', () => {
    expect(orderAccounts([acc('a'), acc('b')], []).map((x) => x.id)).toEqual(['a', 'b']);
  });

  it('reorders an id into the target slot', () => {
    expect(reorder(['a', 'b', 'c'], 'c', 'a')).toEqual(['c', 'a', 'b']);
    expect(reorder(['a', 'b', 'c'], 'a', 'c')).toEqual(['b', 'a', 'c']);
  });

  it('reorder is a no-op for same or unknown target', () => {
    expect(reorder(['a', 'b'], 'a', 'a')).toEqual(['a', 'b']);
    expect(reorder(['a', 'b'], 'a', 'z')).toEqual(['a', 'b']);
  });

  it('toggles membership both ways', () => {
    expect(toggle([], 'a')).toEqual(['a']);
    expect(toggle(['a', 'b'], 'a')).toEqual(['b']);
  });
});
