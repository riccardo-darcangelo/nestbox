import { MessageSummary } from './models';

export function matchesQuery(m: MessageSummary, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (m.subject + m.fromName + m.fromAddress + m.preview).toLowerCase().includes(q);
}
