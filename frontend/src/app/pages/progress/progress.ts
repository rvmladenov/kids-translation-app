import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Progress, SavedScore, SavedWord } from '../../core/models';
import { SpeechService } from '../../core/speech.service';
import { TOPICS } from '../../core/words';
import { BottomNav } from '../../shared/bottom-nav';
import { Icon } from '../../shared/icon';
import { AdminExamSettings } from './admin-exam-settings';

interface Sticker {
  label: string;
  emoji: string;
  bg: string;
  unlocked: boolean;
}

@Component({
  selector: 'app-progress',
  imports: [BottomNav, Icon, AdminExamSettings],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './progress.html',
  styleUrl: './progress.scss',
})
export class ProgressPage {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  protected readonly isAdmin = this.auth.isAdmin;
  private readonly speech = inject(SpeechService);

  protected readonly progress = signal<Progress | null>(null);
  protected readonly history = signal<SavedScore[]>([]);
  protected readonly myWords = signal<SavedWord[]>([]);
  protected readonly error = signal(false);
  protected readonly days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

  protected readonly topicStats = computed(() => {
    const learned = new Set(this.progress()?.learnedWords ?? []);
    return TOPICS.map((t) => {
      const done = t.words.filter((w) => learned.has(w.en)).length;
      return {
        name: t.name,
        color: t.color,
        done,
        total: t.words.length,
        pct: Math.round((done / t.words.length) * 100),
      };
    });
  });

  protected readonly stickers = computed<Sticker[]>(() => {
    const p = this.progress();
    const learned = p?.learnedWords.length ?? 0;
    const perfect = this.history().some((s) => s.game === 'exam' && s.correct === s.total);
    return [
      { label: 'Първа дума', emoji: '⭐', bg: 'var(--blue-soft)', unlocked: learned >= 1 },
      {
        label: '5 дни серия',
        emoji: '🔥',
        bg: 'var(--orange-soft)',
        unlocked: (p?.streak ?? 0) >= 5,
      },
      { label: 'Перфектен изпит', emoji: '✅', bg: 'var(--green-soft)', unlocked: perfect },
      { label: '25 научени думи', emoji: '🏆', bg: 'var(--purple-soft)', unlocked: learned >= 25 },
    ];
  });

  constructor() {
    void this.load();
  }

  protected speak(text: string): void {
    void this.speech.speak(text);
  }

  protected logout(): void {
    void this.auth.logout();
  }

  private async load(): Promise<void> {
    try {
      const [progress, history, words] = await Promise.all([
        this.api.progress(),
        this.api.history(),
        this.api.savedWords(),
      ]);
      this.progress.set(progress);
      this.history.set(history);
      this.myWords.set(words);
    } catch {
      this.error.set(true);
    }
  }
}
