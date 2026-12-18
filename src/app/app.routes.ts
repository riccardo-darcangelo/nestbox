/* istanbul ignore file -- Angular route table, covered by Playwright e2e */
import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'mail' },
  { path: 'mail', loadComponent: () => import('./features/mail/mail-shell').then((m) => m.MailShell) },
  { path: 'settings', loadComponent: () => import('./features/settings/settings').then((m) => m.Settings) },
  { path: 'onboarding', loadComponent: () => import('./features/onboarding/onboarding').then((m) => m.Onboarding) },
  { path: '**', redirectTo: 'mail' },
];
