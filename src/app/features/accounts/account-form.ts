/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, signal, output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MailApi } from '../../core/mail-api';
import { Account } from '../../core/models';
import { TranslatePipe } from '../../core/i18n/translate.pipe';

// Shared mailbox form used by onboarding (first account) and the in-app add dialog.
@Component({
  selector: 'nb-account-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, TranslatePipe],
  template: `
    <form class="form" (submit)="submit($event)">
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
  `,
  styles: [`
    .form { display: flex; flex-direction: column; gap: 12px; text-align: left; }
    label { font-size: 12px; color: var(--nb-muted); display: flex; flex-direction: column; gap: 5px; }
    input { padding: 10px 12px; border-radius: var(--nb-radius-sm); border: 1px solid var(--nb-border); background: var(--nb-s1); color: var(--nb-text); font-size: 14px; }
    .two { display: grid; grid-template-columns: 1fr 100px; gap: 12px; }
    .primary { margin-top: 8px; background: var(--nb-accent); color: var(--nb-accent-contrast); border: 0; padding: 12px; border-radius: var(--nb-radius); font-weight: 600; font-size: 14px; }
    .primary:disabled { opacity: .6; }
    .err { color: var(--nb-danger); font-size: 13px; margin: 0; }
  `],
})
export class AccountForm {
  private readonly api = inject(MailApi);
  readonly added = output<Account>();

  displayName = '';
  email = '';
  imapHost = '';
  imapPort = 993;
  smtpHost = '';
  smtpPort = 465;
  secret = '';
  readonly busy = signal(false);
  readonly error = signal(false);

  async submit(ev: Event): Promise<void> {
    ev.preventDefault();
    this.error.set(false);
    this.busy.set(true);
    try {
      const account = await this.api.addAccount(
        {
          email: this.email, displayName: this.displayName || this.email, color: '#52e6d2',
          imapHost: this.imapHost, imapPort: this.imapPort,
          smtpHost: this.smtpHost, smtpPort: this.smtpPort, authKind: 'password',
        },
        this.secret,
      );
      this.added.emit(account);
    } catch {
      this.error.set(true);
    } finally {
      this.busy.set(false);
    }
  }
}
