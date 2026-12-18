/* istanbul ignore file -- Tauri-only, no behaviour in the browser/e2e */
import { Injectable } from '@angular/core';
import { check } from '@tauri-apps/plugin-updater';
import { relaunch } from '@tauri-apps/plugin-process';

const inTauri = (): boolean => typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

@Injectable({ providedIn: 'root' })
export class Updater {
  // Check GitHub releases on launch; download, install and relaunch if newer.
  async run(): Promise<void> {
    if (!inTauri()) return;
    try {
      const update = await check();
      if (!update) return;
      await update.downloadAndInstall();
      await relaunch();
    } catch {
      // offline, no release yet, or unverifiable signature: retry next launch
    }
  }
}
