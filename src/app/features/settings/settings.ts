/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DecimalPipe } from '@angular/common';
import { ThemeService } from '../../core/theme/theme.service';
import { NbTheme } from '../../core/theme/theme.types';
import { I18n } from '../../core/i18n/i18n';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'nb-settings',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DecimalPipe, TranslatePipe],
  template: `
    <div class="settings">
      <h1>{{ 'settings.title' | t }}</h1>

      <section class="card">
        <h2>{{ 'settings.appearance' | t }}</h2>

        <div class="field">
          <label for="lang">{{ 'settings.language' | t }}</label>
          <select id="lang" [ngModel]="i18n.lang()" (ngModelChange)="i18n.setLang($event)">
            @for (l of i18n.locales; track l.code) {
              <option [value]="l.code">{{ l.label }}</option>
            }
          </select>
        </div>

        <div class="field">
          <label>{{ 'settings.theme' | t }}</label>
          <div class="themes">
            @for (th of theme.themes(); track th.id) {
              <button type="button" class="chip" [class.sel]="th.id === active().id" (click)="theme.setTheme(th.id)">
                <span class="sw" [style.background]="th.tokens.bg"><span class="ac" [style.background]="th.tokens.accent"></span></span>
                {{ th.name }}
              </button>
            }
          </div>
        </div>

        <div class="field">
          <label for="accent">{{ 'settings.accent' | t }}</label>
          <div class="row">
            <input id="accent" type="color" [value]="active().tokens.accent" (input)="setAccent($any($event.target).value)" />
            <span class="hint">{{ 'settings.accentHint' | t }}</span>
          </div>
        </div>

        <div class="field">
          <label for="fontUi">{{ 'settings.fontUi' | t }}</label>
          <input id="fontUi" type="text" [ngModel]="typo().fontUi" (ngModelChange)="theme.setTypography({ fontUi: $event })" />
        </div>

        <div class="field">
          <label for="fontRead">{{ 'settings.fontReading' | t }}</label>
          <input id="fontRead" type="text" [ngModel]="typo().fontReading" (ngModelChange)="theme.setTypography({ fontReading: $event })" />
        </div>

        <div class="field">
          <label for="scale">{{ 'settings.textSize' | t }} · {{ (typo().scale * 100) | number: '1.0-0' }}%</label>
          <input id="scale" type="range" min="0.85" max="1.4" step="0.05" [ngModel]="typo().scale"
                 (ngModelChange)="theme.setTypography({ scale: +$event })" />
        </div>
      </section>

      <section class="card">
        <h2>{{ 'settings.privacy' | t }}</h2>
        <ul class="facts">
          <li>{{ 'settings.fact.remote' | t }}</li>
          <li>{{ 'settings.fact.keychain' | t }}</li>
          <li>{{ 'settings.fact.local' | t }}</li>
          <li>{{ 'settings.fact.tls' | t }}</li>
        </ul>
      </section>
    </div>
  `,
  styles: [`
    .settings { padding: 28px 32px; max-width: 760px; overflow-y: auto; height: 100%; }
    h1 { font-size: 22px; margin: 0 0 20px; }
    .card { background: var(--nb-s1); border: 1px solid var(--nb-border); border-radius: var(--nb-radius); padding: 20px 22px; margin-bottom: 18px; }
    h2 { font-size: 15px; margin: 0 0 16px; }
    .field { margin-bottom: 18px; }
    label { display: block; font-size: 13px; color: var(--nb-muted); margin-bottom: 7px; }
    input[type=text], select { width: 100%; padding: 9px 11px; border-radius: var(--nb-radius-sm); border: 1px solid var(--nb-border); background: var(--nb-s2); color: var(--nb-text); }
    input[type=range] { width: 100%; accent-color: var(--nb-accent); }
    input[type=color] { width: 48px; height: 34px; border: 1px solid var(--nb-border); border-radius: var(--nb-radius-sm); background: var(--nb-s2); }
    .row { display: flex; align-items: center; gap: 12px; }
    .hint { font-size: 12px; color: var(--nb-subtle); }
    .themes { display: flex; flex-wrap: wrap; gap: 10px; }
    .chip { display: flex; align-items: center; gap: 9px; padding: 7px 12px 7px 8px; border: 1px solid var(--nb-border); background: var(--nb-s2); color: var(--nb-text); border-radius: 999px; font-size: 13px; }
    .chip.sel { border-color: var(--nb-accent); color: var(--nb-accent); }
    .sw { width: 22px; height: 22px; border-radius: 50%; display: grid; place-items: center; border: 1px solid var(--nb-border); }
    .ac { width: 9px; height: 9px; border-radius: 50%; }
    .facts { margin: 0; padding-left: 18px; color: var(--nb-muted); font-size: 13px; line-height: 1.8; }
  `],
})
export class Settings {
  readonly theme = inject(ThemeService);
  readonly i18n = inject(I18n);
  readonly active = () => this.theme.activeTheme();
  readonly typo = () => this.theme.appearance().typography;

  setAccent(hex: string): void {
    const base = this.active();
    const custom: NbTheme = {
      ...base,
      id: base.builtin ? base.id + '-custom' : base.id,
      name: base.builtin ? base.name + ' (custom)' : base.name,
      builtin: false,
      tokens: { ...base.tokens, accent: hex },
    };
    this.theme.saveCustomTheme(custom);
    this.theme.setTheme(custom.id);
  }
}
