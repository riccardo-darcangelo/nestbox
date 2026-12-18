/* istanbul ignore file -- Angular component, covered by Playwright e2e */
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'nb-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<img src="assets/logo/nestbox-logo.svg" [style.width.px]="size" [style.height.px]="size"
                  alt="Nestbox" draggable="false" />`,
})
export class Logo {
  @Input() size = 28;
}
