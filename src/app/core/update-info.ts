// Pure helpers for the updater: classify an update and manage the 7-day snooze.
export interface UpdateFlags {
  breaking: boolean;
  security: boolean;
}

const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

export function majorVersion(v: string): number {
  return Number.parseInt(v, 10) || 0;
}

// Breaking: a major bump or a note that says so. Security: a note that says so.
export function updateFlags(current: string, next: string, notes: string): UpdateFlags {
  const n = notes.toLowerCase();
  return {
    breaking: majorVersion(next) > majorVersion(current) || /breaking/.test(n),
    security: /security|sicherheit|cve/.test(n),
  };
}

export function isSnoozed(version: string, raw: string | null, now: number): boolean {
  if (!raw) return false;
  try {
    const s = JSON.parse(raw) as { version?: string; until?: number };
    return s.version === version && typeof s.until === 'number' && now < s.until;
  } catch {
    return false;
  }
}

export function snoozeValue(version: string, now: number): string {
  return JSON.stringify({ version, until: now + SNOOZE_MS });
}

export interface NoteLine {
  kind: 'heading' | 'item' | 'text';
  text: string;
}

// Render release notes (git-cliff markdown) as simple typed lines, no innerHTML.
export function parseNotes(md: string): NoteLine[] {
  const out: NoteLine[] = [];
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^#{1,6}\s+/.test(line)) {
      out.push({ kind: 'heading', text: line.replace(/^#{1,6}\s+/, '') });
    } else if (/^[-*]\s+/.test(line)) {
      out.push({ kind: 'item', text: line.replace(/^[-*]\s+/, '') });
    } else {
      out.push({ kind: 'text', text: line });
    }
  }
  return out;
}
