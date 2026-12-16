/* istanbul ignore file -- Angular service, covered by Playwright e2e */
import { Injectable, signal, effect } from '@angular/core';
import { Locale, LOCALES } from './locales';
import { translate } from './translate';
import { de } from './dict/de';
import { en } from './dict/en';
import { es } from './dict/es';
import { it } from './dict/it';
import { fr } from './dict/fr';
import { pt } from './dict/pt';

const DICTS: Record<Locale, Record<string, string>> = { de, en, es, it, fr, pt };
const STORE_KEY = 'nestbox.locale.v1';

@Injectable({ providedIn: 'root' })
export class I18n {
  readonly locales = LOCALES;
  readonly lang = signal<Locale>(this.initial());

  constructor() {
    effect(() => (document.documentElement.lang = this.lang()));
  }

  setLang(lang: Locale): void {
    this.lang.set(lang);
    localStorage.setItem(STORE_KEY, lang);
  }

  // Missing key falls back to English, then to the key itself.
  t(key: string): string {
    return translate(DICTS, en, this.lang(), key);
  }

  private initial(): Locale {
    const saved = localStorage.getItem(STORE_KEY) as Locale | null;
    return saved && saved in DICTS ? saved : 'en';
  }
}
