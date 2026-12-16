import { describe, it, expect } from 'vitest';
import { matchesQuery } from './search';
import { MessageSummary } from './models';

const msg = (over: Partial<MessageSummary>): MessageSummary => ({
  id: '1', accountId: 'a', folderId: 'f', subject: 'Invoice', fromName: 'Billing',
  fromAddress: 'billing@tool.io', preview: 'Your invoice is ready', date: '', seen: false,
  flagged: false, hasAttachments: false, ...over,
});

describe('matchesQuery', () => {
  it('matches everything on an empty query', () => {
    expect(matchesQuery(msg({}), '   ')).toBe(true);
  });
  it('matches subject case-insensitively', () => {
    expect(matchesQuery(msg({ subject: 'Release plan' }), 'release')).toBe(true);
  });
  it('matches the sender address', () => {
    expect(matchesQuery(msg({}), 'tool.io')).toBe(true);
  });
  it('does not match unrelated text', () => {
    expect(matchesQuery(msg({}), 'zzz')).toBe(false);
  });
});
