import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../../core/api.service';

/** Admin-only card: the exam time limit (0 = no limit). */
@Component({
  selector: 'app-admin-exam-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="card" aria-labelledby="admin-title">
      <p class="badge">Администратор</p>
      <h2 id="admin-title">Време за изпит</h2>
      <p class="help">Изпитът приключва автоматично, когато времето изтече. 0 = без ограничение.</p>

      <div class="row">
        <button
          type="button"
          class="step"
          aria-label="По-малко"
          [disabled]="minutes() <= 0"
          (click)="change(-1)"
        >
          −
        </button>
        <label class="value">
          <input
            type="number"
            inputmode="numeric"
            min="0"
            max="120"
            aria-label="Минути"
            [value]="minutes()"
            (input)="onInput($event)"
          />
          <span>мин.</span>
        </label>
        <button
          type="button"
          class="step"
          aria-label="Повече"
          [disabled]="minutes() >= 120"
          (click)="change(1)"
        >
          +
        </button>
      </div>

      <button type="button" class="save" [disabled]="busy() || !dirty()" (click)="save()">
        {{ busy() ? 'Записвам...' : 'Запази' }}
      </button>
      @if (message()) {
        <p class="msg" [class.error-text]="failed()" role="status">{{ message() }}</p>
      }
    </section>
  `,
  styles: `
    .card {
      margin: 18px 24px 0;
      background: var(--white);
      border: 3px dashed var(--purple-soft);
      border-radius: 24px;
      padding: 16px 18px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .badge {
      align-self: flex-start;
      background: var(--purple-soft);
      color: var(--purple-ink);
      border-radius: 999px;
      padding: 4px 10px;
      font-size: 12px;
      font-weight: 900;
      text-transform: uppercase;
    }
    h2 {
      font-size: 18px;
      font-weight: 900;
    }
    .help {
      font-size: 14px;
      font-weight: 700;
      color: var(--ink-soft);
    }
    .row {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .step {
      width: var(--tap);
      height: var(--tap);
      border-radius: 14px;
      border: none;
      background: var(--purple-bg);
      color: var(--purple);
      font-size: 26px;
      font-weight: 900;
    }
    .value {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-weight: 800;
      color: var(--ink-soft);
    }
    input {
      width: 72px;
      height: var(--tap);
      border-radius: 14px;
      border: 2px solid var(--purple-soft);
      text-align: center;
      font-size: 22px;
      font-weight: 900;
      outline: none;
    }
    input:focus {
      border-color: var(--purple);
    }
    .save {
      height: 52px;
      border-radius: 16px;
      border: none;
      background: var(--purple);
      color: var(--white);
      font-size: 17px;
      font-weight: 900;
    }
    .msg {
      font-size: 15px;
      font-weight: 800;
      color: var(--green-dark);
    }
  `,
})
export class AdminExamSettings {
  private readonly api = inject(ApiService);

  protected readonly minutes = signal(0);
  private readonly savedMinutes = signal(0);
  protected readonly busy = signal(false);
  protected readonly message = signal('');
  protected readonly failed = signal(false);
  protected readonly dirty = () => this.minutes() !== this.savedMinutes();

  constructor() {
    this.api.examSettings().then(
      (s) => {
        this.minutes.set(s.timeLimitMinutes);
        this.savedMinutes.set(s.timeLimitMinutes);
      },
      (err) => this.show(errorMessage(err), true),
    );
  }

  protected change(delta: number): void {
    this.minutes.update((m) => Math.min(120, Math.max(0, m + delta)));
    this.message.set('');
  }

  protected onInput(event: Event): void {
    const n = Math.round(Number((event.target as HTMLInputElement).value));
    this.minutes.set(Number.isFinite(n) ? Math.min(120, Math.max(0, n)) : 0);
    this.message.set('');
  }

  protected async save(): Promise<void> {
    this.busy.set(true);
    try {
      const s = await this.api.updateExamSettings({ timeLimitMinutes: this.minutes() });
      this.minutes.set(s.timeLimitMinutes);
      this.savedMinutes.set(s.timeLimitMinutes);
      this.show(
        s.timeLimitMinutes ? `Запазено: ${s.timeLimitMinutes} мин.` : 'Запазено: без ограничение',
        false,
      );
    } catch (err) {
      this.show(errorMessage(err), true);
    } finally {
      this.busy.set(false);
    }
  }

  private show(text: string, failed: boolean): void {
    this.message.set(text);
    this.failed.set(failed);
  }
}
