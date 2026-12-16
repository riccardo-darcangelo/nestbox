export type Protocol = 'imap';
export type AuthKind = 'password' | 'oauth2';

export interface Account {
  id: string;
  email: string;
  displayName: string;
  color: string;
  imapHost: string;
  imapPort: number;
  smtpHost: string;
  smtpPort: number;
  authKind: AuthKind;
  unread: number;
}

export interface MailFolder {
  id: string;
  accountId: string;
  name: string;
  path: string;
  role: 'inbox' | 'sent' | 'drafts' | 'archive' | 'trash' | 'spam' | 'custom';
  unread: number;
  total: number;
}

export interface MessageSummary {
  id: string;
  accountId: string;
  folderId: string;
  subject: string;
  fromName: string;
  fromAddress: string;
  preview: string;
  date: string;      // ISO
  seen: boolean;
  flagged: boolean;
  hasAttachments: boolean;
}

export interface MessageBody {
  id: string;
  html: string | null;
  text: string | null;
  /** external remote content (tracking pixels / images) blocked by default */
  remoteBlocked: boolean;
}

export interface Draft {
  accountId: string;
  to: string;
  cc?: string;
  bcc?: string;
  subject: string;
  body: string;
}
