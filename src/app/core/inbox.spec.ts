import { describe, it, expect } from 'vitest';
import { inboxFolderIds, byDateDesc } from './inbox';
import { MailFolder, MessageSummary } from './models';

const folder = (id: string, role: MailFolder['role']): MailFolder => ({
  id, accountId: 'a', name: id, path: id, role, unread: 0, total: 0,
});

const msg = (id: string, date: string): MessageSummary => ({
  id, accountId: 'a', folderId: 'f', subject: id, fromName: '', fromAddress: '',
  preview: '', date, seen: true, flagged: false, hasAttachments: false,
});

describe('inbox', () => {
  it('keeps only inbox folders', () => {
    const folders = [folder('f1', 'inbox'), folder('f2', 'sent'), folder('f3', 'inbox')];
    expect(inboxFolderIds(folders)).toEqual(['f1', 'f3']);
  });

  it('sorts messages newest first', () => {
    const out = byDateDesc([
      msg('old', '2026-01-01T00:00:00Z'),
      msg('new', '2026-12-17T00:00:00Z'),
      msg('mid', '2026-06-01T00:00:00Z'),
    ]);
    expect(out.map((m) => m.id)).toEqual(['new', 'mid', 'old']);
  });
});
