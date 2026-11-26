import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** The blue "Думичко" mascot from the design. */
@Component({
  selector: 'app-mascot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="30" r="24" fill="#2F6BFF" />
      <circle cx="20" cy="27" r="7" fill="#fff" />
      <circle cx="36" cy="27" r="7" fill="#fff" />
      <circle cx="21" cy="28" r="3.5" fill="#1B2340" />
      <circle cx="37" cy="28" r="3.5" fill="#1B2340" />
      <path
        d="M22 39 q6 5 12 0"
        stroke="#fff"
        stroke-width="3"
        fill="none"
        stroke-linecap="round"
      />
      <path d="M14 10 l6 8 M42 10 l-6 8" stroke="#2F6BFF" stroke-width="4" stroke-linecap="round" />
    </svg>
  `,
  styles: ':host { display: inline-flex; flex-shrink: 0; }',
})
export class Mascot {
  readonly size = input(56);
}
