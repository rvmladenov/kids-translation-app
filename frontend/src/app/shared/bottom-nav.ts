import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Icon, IconName } from './icon';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Главно меню">
      @for (item of items; track item.link) {
        <a
          [routerLink]="item.link"
          routerLinkActive="active"
          [routerLinkActiveOptions]="{ exact: item.link === '/' }"
          #rla="routerLinkActive"
          [attr.aria-current]="rla.isActive ? 'page' : null"
        >
          <app-icon [name]="item.icon" [size]="26" />
          {{ item.label }}
        </a>
      }
    </nav>
  `,
  styles: `
    nav {
      position: sticky;
      bottom: 0;
      background: var(--white);
      padding: 10px 12px calc(22px + env(safe-area-inset-bottom));
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 4px;
      border-radius: 28px 28px 0 0;
      box-shadow: 0 -4px 20px rgba(27, 35, 64, 0.06);
    }
    a {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 8px 0;
      font-size: 12px;
      font-weight: 800;
      color: var(--ink-soft);
    }
    a.active {
      font-weight: 900;
      color: var(--blue);
    }
  `,
})
export class BottomNav {
  protected readonly items: { link: string; label: string; icon: IconName }[] = [
    { link: '/', label: 'Начало', icon: 'home' },
    { link: '/translate', label: 'Превод', icon: 'translate' },
    { link: '/exam', label: 'Изпит', icon: 'exam' },
    { link: '/progress', label: 'Награди', icon: 'star' },
  ];
}
