import { MailFolder, MessageSummary } from './models';

// Ids of every account's inbox folder, for the unified "all inboxes" view.
export function inboxFolderIds(folders: MailFolder[]): string[] {
  return folders.filter((f) => f.role === 'inbox').map((f) => f.id);
}

// Newest first. ISO date strings compare lexicographically, so no parsing needed.
export function byDateDesc(messages: MessageSummary[]): MessageSummary[] {
  return [...messages].sort((a, b) => b.date.localeCompare(a.date));
}
