/* istanbul ignore file -- Angular pipe, covered by Playwright e2e */
import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18n } from './i18n';

// Impure so a language switch re-renders; it reads the lang signal via t().
@Pipe({ name: 't', standalone: true, pure: false })
export class TranslatePipe implements PipeTransform {
  private readonly i18n = inject(I18n);
  transform(key: string): string {
    return this.i18n.t(key);
  }
}
