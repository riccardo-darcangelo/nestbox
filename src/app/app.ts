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
  `],
})
export class App implements OnInit {
  readonly theme = inject(ThemeService);
  private readonly updater = inject(Updater);
  readonly mode = () => this.theme.activeTheme().mode;

  ngOnInit(): void {
    void this.updater.run();
  }
}
