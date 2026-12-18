/* istanbul ignore file -- Tauri-only, no behaviour in the browser/e2e */
import { Injectable, signal } from '@angular/core';
import { check, Update } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';
import { updateFlags, isSnoozed, snoozeValue, parseNotes, UpdateFlags, NoteLine } from './update-info';

const inTauri = (): boolean => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
const SNOOZE_KEY = 'nestbox.updateSnooze.v1';

export interface PendingUpdate extends UpdateFlags {
  version: string;
  notes: NoteLine[];
}

@Injectable({ providedIn: 'root' })
export class Updater {
  readonly pending = signal<PendingUpdate | null>(null);
  readonly installing = signal(false);
  readonly error = signal<string | null>(null);
  private update: Update | null = null;

  // Check on launch and, unless snoozed, surface the update for the user to decide.
  async run(): Promise<void> {
    if (!inTauri()) return;
    try {
      const update = await check();
      if (!update) return;
      const version = update.version;
      if (isSnoozed(version, localStorage.getItem(SNOOZE_KEY), Date.now())) return;
      const body = update.body ?? '';
      this.update = update;
      this.pending.set({ version, notes: parseNotes(body), ...updateFlags(update.currentVersion, version, body) });
    } catch {
      // offline or no release yet: try again next launch
    }
  }

  async accept(): Promise<void> {
    if (!this.update) return;
    this.error.set(null);
    this.installing.set(true);
    try {
      await this.update.downloadAndInstall();
      await relaunch();
    } catch (e) {
      this.error.set(String(e));
      this.installing.set(false);
    }
  }

  decline(): void {
    const p = this.pending();
    // Security updates are only postponed to the next launch, never silenced for 7 days.
    if (p && !p.security) {
      try {
        localStorage.setItem(SNOOZE_KEY, snoozeValue(p.version, Date.now()));
      } catch {
        // storage unavailable; snooze lasts this session only
      }
    }
    this.pending.set(null);
  }
}
