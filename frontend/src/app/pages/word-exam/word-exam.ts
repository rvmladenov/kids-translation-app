import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { GameStateService } from '../../core/game-state.service';
import { CanLeave } from '../../core/leave.guard';
import { Progress, ScoreWord } from '../../core/models';
import { TOPICS, Word, isCorrect, sample, topicById } from '../../core/words';
import { Dialog } from '../../shared/dialog';
import { Icon } from '../../shared/icon';

const WORDS_PER_TOPIC = 6;
/** Used when the settings can't be loaded (offline); same as the backend default. */
const FALLBACK_LIMIT_MINUTES = 5;

type EndReason = 'submit' | 'timeout' | 'leave';

interface Sheet {
  words: Word[];
  answers: string[];
}

interface Outcome {
  reason: EndReason;
  words: ScoreWord[];
  correct: number;
  total: number;
  seconds: number;
  /** null while saving; false when saving failed */
  saved: boolean | null;
  /** Nothing was typed at all, so nothing is saved. */
  empty: boolean;
  progress: Progress | null;
}

function newSheets(): Record<string, Sheet> {
  return Object.fromEntries(
    TOPICS.map((t) => {
      const words = sample(t.words, WORDS_PER_TOPIC);
      return [t.id, { words, answers: words.map(() => '') }];
    }),
  );
}

function newExamId(): string {
  return (
    globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );
}

/** 75 → "1:15" */
export function formatTime(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

@Component({
  selector: 'app-word-exam',
  imports: [RouterLink, Icon, Dialog],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './word-exam.html',
  styleUrl: './word-exam.scss',
})
export class WordExamPage implements CanLeave {
  private readonly api = inject(ApiService);
  private readonly game = inject(GameStateService);
  private readonly router = inject(Router);
  protected readonly user = inject(AuthService).user;

  /** ?topic=animals (bound by the router) */
  readonly topicParam = input<string | undefined>(undefined, { alias: 'topic' });

  protected readonly topics = TOPICS;
  protected readonly formatTime = formatTime;

  // --- answers, remembered per topic tab for the whole exam ---
  private readonly sheets = signal<Record<string, Sheet>>(newSheets());
  protected readonly topicId = linkedSignal(() => topicById(this.topicParam()).id);
  private readonly opened = signal<string[]>([]);
  /** Tabs the kid has looked at: these are scored when the exam ends. */
  private readonly visited = computed(() => [...new Set([...this.opened(), this.topicId()])]);
  protected readonly topic = computed(() => topicById(this.topicId()));
  protected readonly words = computed(() => this.sheets()[this.topicId()].words);
  protected readonly answers = computed(() => this.sheets()[this.topicId()].answers);
  private readonly checkedTopics = signal<ReadonlySet<string>>(new Set());

  protected readonly filled = computed(() => this.answers().filter((a) => a.trim()).length);
  protected readonly right = computed(
    () => this.words().filter((w, i) => isCorrect(this.answers()[i], w.en)).length,
  );
  private readonly hasAnswers = computed(() =>
    Object.values(this.sheets()).some((s) => s.answers.some((a) => a.trim())),
  );

  // --- timer ---
  private examId = newExamId();
  private readonly startedAt = signal(Date.now());
  private readonly now = signal(Date.now());
  private readonly endedAt = signal<number | null>(null);
  protected readonly elapsed = computed(
    () => ((this.endedAt() ?? this.now()) - this.startedAt()) / 1000,
  );
  /** Seconds, or 0 for no limit; null until loaded. */
  protected readonly limit = signal<number | null>(null);
  protected readonly remaining = computed(() => {
    const limit = this.limit();
    return limit ? limit - this.elapsed() : null;
  });

  // --- exam state ---
  protected readonly status = signal<'running' | 'finished'>('running');
  protected readonly outcome = signal<Outcome | null>(null);
  protected readonly finishOpen = signal(false);
  protected readonly leaveOpen = signal(false);
  protected readonly leaving = signal(false);
  /** Set while leaving: closing the finish dialog lets the navigation go on. */
  private continueLeaving: ((leave: boolean) => void) | null = null;

  protected readonly finishTitle = computed(() => {
    const o = this.outcome();
    if (o?.reason === 'timeout') return 'Времето изтече!';
    if (o && o.reason === 'submit' && this.starCount() >= 2) {
      return `Браво, ${this.user()?.displayName ?? ''}!`;
    }
    return 'Изпитът приключи';
  });

  protected readonly starCount = computed(() => {
    const o = this.outcome();
    const ratio = o && o.total ? o.correct / o.total : 0;
    return ratio === 1 ? 3 : ratio >= 0.5 ? 2 : 1;
  });

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));

    this.api.examSettings().then(
      (s) => this.limit.set(s.timeLimitMinutes * 60),
      () => this.limit.set(FALLBACK_LIMIT_MINUTES * 60),
    );

    // End the exam when the time limit is reached.
    effect(() => {
      const left = this.remaining();
      if (this.status() === 'running' && left !== null && left <= 0) {
        void this.finish('timeout');
      }
    });
  }

  // --- answering ---

  protected pickTopic(id: string): void {
    this.opened.update((o) => (o.includes(this.topicId()) ? o : [...o, this.topicId()]));
    this.topicId.set(id);
  }

  protected setAnswer(i: number, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.updateAnswers((a) => a.map((v, j) => (j === i ? value : v)));
  }

  /** Fills in the next letter of the first unfinished word. */
  protected hint(): void {
    const i = this.words().findIndex((w, j) => !isCorrect(this.answers()[j], w.en));
    if (i < 0) return;
    const target = this.words()[i].en;
    const typed = this.answers()[i].trim().toLowerCase();
    let n = 0;
    while (n < typed.length && typed[n] === target[n]) n++;
    this.updateAnswers((a) => a.map((v, j) => (j === i ? target.slice(0, n + 1) : v)));
    document.getElementById(`ans-${i}`)?.focus();
  }

  /** "Провери": shows right/wrong for this tab; the exam keeps going. */
  protected check(): void {
    this.checkedTopics.update((s) => new Set(s).add(this.topicId()));
  }

  protected isChecked(): boolean {
    return this.status() === 'finished' || this.checkedTopics().has(this.topicId());
  }

  protected state(i: number): 'right' | 'wrong' | null {
    if (!this.isChecked()) return null;
    return isCorrect(this.answers()[i], this.words()[i].en) ? 'right' : 'wrong';
  }

  private updateAnswers(fn: (answers: string[]) => string[]): void {
    if (this.status() !== 'running') return;
    const id = this.topicId();
    this.sheets.update((all) => ({ ...all, [id]: { ...all[id], answers: fn(all[id].answers) } }));
    this.checkedTopics.update((s) => {
      const next = new Set(s);
      next.delete(id);
      return next;
    });
  }

  // --- ending ---

  /** Checks every word in every opened tab, saves one score per topic and shows the finish dialog. */
  protected async finish(reason: EndReason): Promise<void> {
    if (this.status() !== 'running') return;
    this.status.set('finished');
    this.endedAt.set(Date.now());
    const seconds = Math.round(this.elapsed());

    const perTopic = this.visited().map((topicId) => {
      const sheet = this.sheets()[topicId];
      const words: ScoreWord[] = sheet.words.map((w, i) => ({
        bg: w.bg,
        en: w.en,
        answer: sheet.answers[i].trim(),
        correct: isCorrect(sheet.answers[i], w.en),
      }));
      return { topicId, words };
    });
    const words = perTopic.flatMap((t) => t.words);
    const correct = words.filter((w) => w.correct).length;
    this.outcome.set({
      reason,
      words,
      correct,
      total: words.length,
      seconds,
      saved: null,
      progress: null,
      // Nothing typed at all (e.g. the time ran out untouched): don't save an empty exam.
      empty: !this.hasAnswers(),
    });
    this.finishOpen.set(true);
    if (this.outcome()?.empty) return;
    let progress: Progress | null = null;
    try {
      for (const t of perTopic) {
        progress = (
          await this.api.saveScore('exam', t.topicId, t.words, {
            durationSeconds: seconds,
            examId: this.examId,
          })
        ).progress;
      }
      this.outcome.update((o) => o && { ...o, saved: true, progress });
    } catch {
      this.outcome.update((o) => o && { ...o, saved: false });
    }
    this.game.lastExam.set({ topicId: this.topicId(), words, progress });
  }

  /** "Нов изпит": new words in every tab, timer from zero. */
  protected restart(): void {
    this.sheets.set(newSheets());
    this.opened.set([]);
    this.checkedTopics.set(new Set());
    this.outcome.set(null);
    this.finishOpen.set(false);
    this.examId = newExamId();
    this.startedAt.set(Date.now());
    this.now.set(Date.now());
    this.endedAt.set(null);
    this.status.set('running');
  }

  protected showMistakes(): void {
    this.finishOpen.set(false);
    void this.router.navigateByUrl('/exam/results');
  }

  protected closeFinish(): void {
    this.finishOpen.set(false);
    if (this.continueLeaving) {
      this.continueLeaving(true);
      this.continueLeaving = null;
    }
  }

  // --- leaving ---

  /** Router guard: a started exam asks first, and leaving finishes it. */
  canLeave(): boolean | Promise<boolean> {
    if (this.status() !== 'running' || !this.hasAnswers()) return true;
    this.leaveOpen.set(true);
    return new Promise<boolean>((resolve) => (this.continueLeaving = resolve));
  }

  protected stay(): void {
    this.leaveOpen.set(false);
    this.continueLeaving?.(false);
    this.continueLeaving = null;
  }

  protected async leave(): Promise<void> {
    this.leaveOpen.set(false);
    this.leaving.set(true);
    await this.finish('leave'); // the finish dialog's button then lets the navigation continue
  }

  /** Browser tab closed or reloaded during a started exam (web only). */
  @HostListener('window:beforeunload', ['$event'])
  protected onBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.status() === 'running' && this.hasAnswers()) event.preventDefault();
  }
}
