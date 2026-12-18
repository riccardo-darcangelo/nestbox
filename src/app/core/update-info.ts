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
