/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Logo } from '../../shared/logo';
import { MailApi } from '../../core/mail-api';
import { I18n } from '../../core/i18n/i18n';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

@Component({
  selector: 'nb-onboarding',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, Logo, TranslatePipe],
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

        <form class="form" (submit)="connect($event)">
          <label>{{ 'onboarding.name' | t }}<input [(ngModel)]="displayName" name="displayName" placeholder="DARCDESIGN" /></label>
          <label>{{ 'onboarding.email' | t }}<input [(ngModel)]="email" name="email" type="email" placeholder="du@example.com" /></label>
          <div class="two">
            <label>{{ 'onboarding.imap' | t }}<input [(ngModel)]="imapHost" name="imapHost" placeholder="imap.example.com" /></label>
            <label>{{ 'onboarding.port' | t }}<input [(ngModel)]="imapPort" name="imapPort" type="number" /></label>
          </div>
          <div class="two">
            <label>{{ 'onboarding.smtp' | t }}<input [(ngModel)]="smtpHost" name="smtpHost" placeholder="smtp.example.com" /></label>
            <label>{{ 'onboarding.port' | t }}<input [(ngModel)]="smtpPort" name="smtpPort" type="number" /></label>
          </div>
          <label>{{ 'onboarding.password' | t }}<input [(ngModel)]="secret" name="secret" type="password" [placeholder]="'onboarding.passwordHint' | t" /></label>
          @if (error()) { <p class="err">{{ 'onboarding.error' | t }}</p> }
          <button class="primary" type="submit" [disabled]="busy()">
            {{ (busy() ? 'onboarding.connecting' : 'onboarding.addAccount') | t }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .wrap { position: relative; display: grid; place-items: center; height: 100%; padding: 24px; overflow-y: auto; }
    .lang { position: absolute; top: 20px; right: 24px; padding: 7px 10px; border-radius: var(--nb-radius-sm); border: 1px solid var(--nb-border); background: var(--nb-s1); color: var(--nb-text); font-size: 13px; }
    .panel { width: 440px; max-width: 100%; text-align: center; }
    h1 { font-size: 24px; margin: 16px 0 6px; }
    .sub { color: var(--nb-muted); margin: 0 0 24px; }
    .form { display: flex; flex-direction: column; gap: 12px; text-align: left; }
    label { font-size: 12px; color: var(--nb-muted); display: flex; flex-direction: column; gap: 5px; }
    input { padding: 10px 12px; border-radius: var(--nb-radius-sm); border: 1px solid var(--nb-border); background: var(--nb-s1); color: var(--nb-text); font-size: 14px; }
    .two { display: grid; grid-template-columns: 1fr 100px; gap: 12px; }
    .primary { margin-top: 8px; background: var(--nb-accent); color: var(--nb-accent-contrast); border: 0; padding: 12px; border-radius: var(--nb-radius); font-weight: 600; font-size: 14px; }
    .err { color: var(--nb-danger); font-size: 13px; margin: 0; }
  `],
})
export class Onboarding {
  private readonly api = inject(MailApi);
  private readonly router = inject(Router);
  readonly i18n = inject(I18n);

  displayName = '';
  email = '';
  imapHost = '';
  imapPort = 993;
  smtpHost = '';
  smtpPort = 465;
  secret = '';
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  async connect(ev: Event): Promise<void> {
    ev.preventDefault();
    this.error.set(null);
    this.busy.set(true);
    try {
      await this.api.addAccount(
        {
          email: this.email, displayName: this.displayName || this.email, color: '#52e6d2',
          imapHost: this.imapHost, imapPort: this.imapPort,
          smtpHost: this.smtpHost, smtpPort: this.smtpPort, authKind: 'password',
        },
        this.secret,
      );
      await this.router.navigate(['/mail']);
    } catch {
      this.error.set('x');
    } finally {
      this.busy.set(false);
    }
  }
}
