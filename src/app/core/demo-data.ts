import { Account, MailFolder, MessageSummary, MessageBody } from './models';

// Used only during `ng serve` so the UI is explorable without the Rust core.
export const DEMO_ACCOUNTS: Account[] = [
  { id: 'a1', email: 'riccardo@darcdesign.de', displayName: 'DARCDESIGN', color: '#52e6d2',
    imapHost: 'imap.example.com', imapPort: 993, smtpHost: 'smtp.example.com', smtpPort: 465,
    authKind: 'password', unread: 3 },
  { id: 'a2', email: 'hello@guildnest.app', displayName: 'GuildNest', color: '#c7812e',
    imapHost: 'imap.example.com', imapPort: 993, smtpHost: 'smtp.example.com', smtpPort: 465,
    authKind: 'oauth2', unread: 1 },
];

export const DEMO_FOLDERS: MailFolder[] = [
  { id: 'f1', accountId: 'a1', name: 'Inbox', path: 'INBOX', role: 'inbox', unread: 3, total: 42 },
  { id: 'f2', accountId: 'a1', name: 'Sent', path: 'Sent', role: 'sent', unread: 0, total: 18 },
  { id: 'f3', accountId: 'a1', name: 'Drafts', path: 'Drafts', role: 'drafts', unread: 0, total: 2 },
  { id: 'f4', accountId: 'a1', name: 'Archive', path: 'Archive', role: 'archive', unread: 0, total: 211 },
  { id: 'f5', accountId: 'a2', name: 'Inbox', path: 'INBOX', role: 'inbox', unread: 1, total: 9 },
];

export const DEMO_MESSAGES: MessageSummary[] = [
  { id: 'm1', accountId: 'a1', folderId: 'f1', subject: 'Website relaunch proposal', fromName: 'Lena Fischer',
    fromAddress: 'lena@client.com', preview: 'Hi Riccardo, thanks for the call yesterday …',
    date: '2026-12-16T09:12:00Z', seen: false, flagged: true, hasAttachments: true },
  { id: 'm2', accountId: 'a1', folderId: 'f1', subject: 'November invoice', fromName: 'Billing',
    fromAddress: 'billing@tool.io', preview: 'Your invoice is ready to download …',
    date: '2026-12-15T16:40:00Z', seen: false, flagged: false, hasAttachments: false },
  { id: 'm3', accountId: 'a1', folderId: 'f1', subject: 'Re: Deployment plan', fromName: 'Max Weber',
    fromAddress: 'max@team.dev', preview: 'Works for me. Let us ship the release on Friday …',
    date: '2026-12-15T11:02:00Z', seen: true, flagged: false, hasAttachments: false },
];

export const DEMO_BODY: MessageBody = {
  id: 'm1',
  text: 'Hi Riccardo,\n\nthanks for the call yesterday. Attached is our proposal for the website relaunch.\n\nBest regards\nLena',
  html: null,
  remoteBlocked: true,
};
