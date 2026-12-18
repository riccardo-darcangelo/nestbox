/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { Logo } from './shared/logo';
import { ThemeService } from './core/theme/theme.service';
import { Updater } from './core/updater';
import { TranslatePipe } from './core/i18n/translate.pipe';

@Component({
  selector: 'nb-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Logo, TranslatePipe],
  template: `
    <div class="shell">
      <nav class="rail" aria-label="Navigation">
        <a class="brand" routerLink="/mail" title="Nestbox" aria-label="Nestbox">
          <nb-logo [size]="30" />
        </a>

        <div class="group">
          <a class="item" routerLink="/mail" routerLinkActive="active" [title]="'nav.mail' | t">
            <span class="ic" aria-hidden="true">✉</span>
          </a>
          <a class="item" routerLink="/settings" routerLinkActive="active" [title]="'nav.settings' | t">
            <span class="ic" aria-hidden="true">⚙</span>
          </a>
        </div>

        <div class="spacer"></div>

        <button class="item" type="button" (click)="theme.toggleMode()"
                [title]="(mode() === 'dark' ? 'theme.toLight' : 'theme.toDark') | t"
                [attr.aria-label]="'theme.toggle' | t">
          <span class="ic" aria-hidden="true">{{ mode() === 'dark' ? '☾' : '☀' }}</span>
        </button>
      </nav>

      <main class="content">
        <router-outlet />
      </main>
    </div>

    @if (updater.pending(); as u) {
      <div class="up-backdrop"></div>
      <div class="up-modal" role="dialog" aria-modal="true" aria-labelledby="up-title">
        <h2 id="up-title">{{ 'update.title' | t }} v{{ u.version }}</h2>
        @if (u.security) {
          <p class="up-warn security">{{ 'update.security' | t }}</p>
        } @else if (u.breaking) {
          <p class="up-warn breaking">{{ 'update.breaking' | t }}</p>
        }
        @if (u.notes.length) {
          <div class="up-notes">
            @for (line of u.notes; track $index) {
              @switch (line.kind) {
                @case ('heading') { <div class="nh">{{ line.text }}</div> }
                @case ('item') { <div class="ni">{{ line.text }}</div> }
                @default { <div class="nt">{{ line.text }}</div> }
              }
            }
          </div>
        }
        @if (updater.error(); as err) { <p class="up-err">{{ err }}</p> }
        <div class="up-actions">
          <button class="up-later" type="button" [disabled]="updater.installing()" (click)="updater.decline()">{{ 'update.later' | t }}</button>
          <button class="up-accept" type="button" [disabled]="updater.installing()" (click)="updater.accept()">
            {{ (updater.installing() ? 'update.installing' : 'update.accept') | t }}
          </button>
        </div>
      </div>
    }
  `,
  styles: [`
    .shell { display: flex; height: 100vh; width: 100vw; overflow: hidden; }
    .rail {
      width: 60px; flex: 0 0 60px; background: var(--nb-s0);
      border-right: 1px solid var(--nb-border);
      display: flex; flex-direction: column; align-items: center; padding: 12px 0; gap: 8px;
    }
    .brand { display: grid; place-items: center; width: 44px; height: 44px; margin-bottom: 6px; border-radius: var(--nb-radius); }
    .group { display: flex; flex-direction: column; gap: 6px; }
    .spacer { flex: 1; }
    .item {
      width: 44px; height: 44px; display: grid; place-items: center;
      border-radius: var(--nb-radius); color: var(--nb-muted);
      text-decoration: none; background: transparent; border: 0; transition: background .15s, color .15s;
    }
    .item:hover { background: var(--nb-s2); color: var(--nb-text); }
    .item.active { background: var(--nb-accent-soft); color: var(--nb-accent); }
    .ic { font-size: 18px; line-height: 1; }
    .content { flex: 1; min-width: 0; background: var(--nb-bg); }
    .up-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,.45); z-index: 50; }
    .up-modal { position: fixed; top: 50%; left: 50%; transform: translate(-50%,-50%); z-index: 51;
      width: 460px; max-width: calc(100vw - 48px); max-height: calc(100vh - 48px); overflow-y: auto;
      background: var(--nb-s1); border: 1px solid var(--nb-border); border-radius: var(--nb-radius);
      box-shadow: var(--nb-shadow); padding: 20px 22px; }
    .up-modal h2 { font-size: 17px; margin: 0 0 12px; }
    .up-warn { font-size: 13px; font-weight: 600; border-radius: var(--nb-radius-sm); padding: 9px 11px; margin: 0 0 12px; }
    .up-warn.security { color: var(--nb-danger); background: var(--nb-s2); border-left: 3px solid var(--nb-danger); }
    .up-warn.breaking { color: var(--nb-accent); background: var(--nb-s2); border-left: 3px solid var(--nb-accent); }
    .up-notes { font-size: 12px; background: var(--nb-s2); border-radius: var(--nb-radius-sm);
      padding: 10px 12px; margin: 0 0 14px; max-height: 240px; overflow-y: auto; }
    .up-notes .nh { font-weight: 700; color: var(--nb-text); margin: 8px 0 4px; }
    .up-notes .nh:first-child { margin-top: 0; }
    .up-notes .ni { color: var(--nb-muted); position: relative; padding-left: 14px; margin: 2px 0; }
    .up-notes .ni::before { content: '•'; position: absolute; left: 2px; color: var(--nb-accent); }
    .up-notes .nt { color: var(--nb-muted); margin: 4px 0; }
    .up-err { color: var(--nb-danger); font-size: 12px; margin: 0 0 10px; }
    .up-actions { display: flex; justify-content: flex-end; gap: 10px; }
    .up-actions button { padding: 9px 16px; border-radius: var(--nb-radius); font-weight: 600; font-size: 13px; border: 1px solid var(--nb-border); }
    .up-later { background: var(--nb-s2); color: var(--nb-text); }
    .up-accept { background: var(--nb-accent); color: var(--nb-accent-contrast); border: 0; }
    .up-actions button:disabled { opacity: .6; }
  `],
})
export class App implements OnInit {
  readonly theme = inject(ThemeService);
  readonly updater = inject(Updater);
  readonly mode = () => this.theme.activeTheme().mode;

  ngOnInit(): void {
    void this.updater.run();
  }
}
