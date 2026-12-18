/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Logo } from '../../shared/logo';
import { I18n } from '../../core/i18n/i18n';
import { TranslatePipe } from '../../core/i18n/translate.pipe';
import { AccountForm } from '../accounts/account-form';

@Component({
  selector: 'nb-onboarding',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Logo, TranslatePipe, AccountForm],
  template: `
    <div class="wrap">
      <select class="lang" [ngModel]="i18n.lang()" (ngModelChange)="i18n.setLang($event)" [attr.aria-label]="'settings.language' | t">
        @for (l of i18n.locales; track l.code) {
          <option [value]="l.code">{{ l.label }}</option>
        }
      </select>
      <div class="panel">
        <nb-logo [size]="56" />
        <h1>{{ 'onboarding.welcome' | t }}</h1>
        <p class="sub">{{ 'onboarding.subtitle' | t }}</p>
        <nb-account-form (added)="done()" />
      </div>
    </div>
  `,
  styles: [`
    .wrap { position: relative; display: grid; place-items: center; height: 100%; padding: 24px; overflow-y: auto; }
    .lang { position: absolute; top: 20px; right: 24px; padding: 7px 10px; border-radius: var(--nb-radius-sm); border: 1px solid var(--nb-border); background: var(--nb-s1); color: var(--nb-text); font-size: 13px; }
    .panel { width: 440px; max-width: 100%; text-align: center; }
    h1 { font-size: 24px; margin: 16px 0 6px; }
    .sub { color: var(--nb-muted); margin: 0 0 24px; }
  `],
})
export class Onboarding {
  private readonly router = inject(Router);
  readonly i18n = inject(I18n);

  done(): void {
    this.router.navigate(['/mail']);
  }
}
