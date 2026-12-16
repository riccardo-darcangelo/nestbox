import { Injectable, signal, computed, effect } from '@angular/core';
import { NbTheme, ThemeTokens, Typography, Appearance } from './theme.types';
import { BUILTIN_THEMES, DEFAULT_TYPOGRAPHY, THEME_D_DARK } from './tokens';

const STORE_KEY = 'nestbox.appearance.v1';
const CUSTOM_KEY = 'nestbox.customThemes.v1';

const VAR_MAP: Record<keyof ThemeTokens, string> = {
  bg: '--nb-bg', s0: '--nb-s0', s1: '--nb-s1', s2: '--nb-s2', s3: '--nb-s3',
  border: '--nb-border', text: '--nb-text', muted: '--nb-muted', subtle: '--nb-subtle',
  accent: '--nb-accent', accentContrast: '--nb-accent-contrast', accentSoft: '--nb-accent-soft',
  gold: '--nb-gold', danger: '--nb-danger',
};

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly _custom = signal<NbTheme[]>(this.loadCustom());
  private readonly _appearance = signal<Appearance>(this.loadAppearance());

  readonly themes = computed<NbTheme[]>(() => [...BUILTIN_THEMES, ...this._custom()]);
  readonly appearance = this._appearance.asReadonly();
  readonly activeTheme = computed<NbTheme>(
    () => this.themes().find((t) => t.id === this._appearance().themeId) ?? THEME_D_DARK,
  );

  constructor() {
    effect(() => this.apply(this.activeTheme(), this._appearance().typography));
  }

  setTheme(themeId: string): void {
    this._appearance.update((a) => ({ ...a, themeId }));
    this.persist();
  }

  toggleMode(): void {
    const target = this.activeTheme().mode === 'dark' ? 'light' : 'dark';
    const next = this.themes().find((t) => t.mode === target);
    if (next) this.setTheme(next.id);
  }

  setTypography(patch: Partial<Typography>): void {
    this._appearance.update((a) => ({ ...a, typography: { ...a.typography, ...patch } }));
    this.persist();
  }

  saveCustomTheme(theme: NbTheme): void {
    const t: NbTheme = { ...theme, builtin: false };
    this._custom.update((list) => {
      const i = list.findIndex((x) => x.id === t.id);
      if (i >= 0) { const c = [...list]; c[i] = t; return c; }
      return [...list, t];
    });
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(this._custom()));
  }

  deleteCustomTheme(id: string): void {
    this._custom.update((list) => list.filter((t) => t.id !== id));
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(this._custom()));
    if (this._appearance().themeId === id) this.setTheme(THEME_D_DARK.id);
  }

  private apply(theme: NbTheme, typo: Typography): void {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme.mode);
    for (const key of Object.keys(VAR_MAP) as (keyof ThemeTokens)[]) {
      root.style.setProperty(VAR_MAP[key], theme.tokens[key]);
    }
    root.style.setProperty('--nb-font-ui', typo.fontUi);
    root.style.setProperty('--nb-font-reading', typo.fontReading);
    root.style.setProperty('--nb-font-scale', String(typo.scale));
  }

  private loadAppearance(): Appearance {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw) as Appearance;
    } catch { /* corrupt storage: fall back */ }
    return { themeId: THEME_D_DARK.id, typography: { ...DEFAULT_TYPOGRAPHY } };
  }

  private loadCustom(): NbTheme[] {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      if (raw) return JSON.parse(raw) as NbTheme[];
    } catch { /* corrupt storage: ignore */ }
    return [];
  }

  private persist(): void {
    localStorage.setItem(STORE_KEY, JSON.stringify(this._appearance()));
  }
}
