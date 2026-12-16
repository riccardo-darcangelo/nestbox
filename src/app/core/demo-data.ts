import { Account, MailFolder, MessageSummary, MessageBody } from './models';

/** Demo data used only during `ng serve` so the UI is explorable without the Rust core. */
export const DEMO_ACCOUNTS: Account[] = [
  { id: 'a1', email: 'riccardo@darcdesign.de', displayName: 'DARCDESIGN', color: '#52e6d2',
    imapHost: 'imap.example.com', imapPort: 993, smtpHost: 'smtp.example.com', smtpPort: 465,
    authKind: 'password', unread: 3 },
  { id: 'a2', email: 'hello@guildnest.app', displayName: 'GuildNest', color: '#c7812e',
    imapHost: 'imap.example.com', imapPort: 993, smtpHost: 'smtp.example.com', smtpPort: 465,
    authKind: 'oauth2', unread: 1 },
];

export const DEMO_FOLDERS: MailFolder[] = [
  { id: 'f1', accountId: 'a1', name: 'Posteingang', path: 'INBOX', role: 'inbox', unread: 3, total: 42 },
  { id: 'f2', accountId: 'a1', name: 'Gesendet', path: 'Sent', role: 'sent', unread: 0, total: 18 },
  { id: 'f3', accountId: 'a1', name: 'Entwürfe', path: 'Drafts', role: 'drafts', unread: 0, total: 2 },
  { id: 'f4', accountId: 'a1', name: 'Archiv', path: 'Archive', role: 'archive', unread: 0, total: 211 },
  { id: 'f5', accountId: 'a2', name: 'Posteingang', path: 'INBOX', role: 'inbox', unread: 1, total: 9 },
];

export const DEMO_MESSAGES: MessageSummary[] = [
  { id: 'm1', accountId: 'a1', folderId: 'f1', subject: 'Angebot Website-Relaunch', fromName: 'Lena Fischer',
    fromAddress: 'lena@kunde.de', preview: 'Hallo Riccardo, vielen Dank für das Gespräch gestern …',
    date: '2026-12-16T09:12:00Z', seen: false, flagged: true, hasAttachments: true },
  { id: 'm2', accountId: 'a1', folderId: 'f1', subject: 'Rechnung November', fromName: 'Buchhaltung',
    fromAddress: 'billing@tool.io', preview: 'Ihre Rechnung steht zum Download bereit …',
    date: '2026-12-15T16:40:00Z', seen: false, flagged: false, hasAttachments: false },
  { id: 'm3', accountId: 'a1', folderId: 'f1', subject: 'Re: Deployment-Plan', fromName: 'Max Weber',
    fromAddress: 'max@team.dev', preview: 'Passt für mich. Lass uns Freitag das Release machen …',
    date: '2026-12-15T11:02:00Z', seen: true, flagged: false, hasAttachments: false },
];

export const DEMO_BODY: MessageBody = {
  id: 'm1',
  text: 'Hallo Riccardo,\n\nvielen Dank für das Gespräch gestern. Anbei unser Angebot für den Website-Relaunch.\n\nViele Grüße\nLena',
  html: null,
  remoteBlocked: true,
};
