import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ScoreWord } from '../../core/models';
import { SpeechService } from '../../core/speech.service';
import { ALL_WORDS, TOPICS, Word, sample } from '../../core/words';
import { Icon } from '../../shared/icon';

const ROUNDS = 6;
const LIVES = 3;

interface Round {
  target: Word;
  topicId: string;
  options: Word[];
}

function makeRounds(): Round[] {
  return sample(ALL_WORDS, ROUNDS).map((target) => {
    const topic = TOPICS.find((t) => t.words.includes(target))!;
    const others = sample(
      topic.words.filter((w) => w !== target),
      3,
    );
    return { target, topicId: topic.id, options: sample([target, ...others], 4) };
  });
}

@Component({
  selector: 'app-picture-quiz',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './picture-quiz.html',
  styleUrl: './picture-quiz.scss',
})
export class PictureQuizPage {
  private readonly api = inject(ApiService);
  private readonly speech = inject(SpeechService);

  protected readonly rounds = signal<Round[]>(makeRounds());
  protected readonly index = signal(0);
  protected readonly picked = signal<Word | null>(null);
  protected readonly results = signal<ScoreWord[]>([]);
  protected readonly lives = signal(LIVES);
  protected readonly saved = signal<'idle' | 'saving' | 'done' | 'failed'>('idle');

  protected readonly round = computed(() => this.rounds()[this.index()] ?? null);
  protected readonly isRight = computed(() => this.picked() === this.round()?.target);
  protected readonly finished = computed(
    () => this.index() >= this.rounds().length || this.lives() === 0,
  );
  protected readonly correctCount = computed(() => this.results().filter((r) => r.correct).length);
  protected readonly hearts = computed(() =>
    Array.from({ length: LIVES }, (_, i) => i < this.lives()),
  );

  protected pick(option: Word): void {
    const round = this.round();
    if (!round || this.picked()) return;
    this.picked.set(option);
    const correct = option === round.target;
    this.results.update((r) => [
      ...r,
      { bg: round.target.bg, en: round.target.en, answer: option.en, correct },
    ]);
    if (!correct) this.lives.update((l) => l - 1);
  }

  protected optionState(option: Word): 'right' | 'wrong' | null {
    const picked = this.picked();
    if (!picked) return null;
    if (option === this.round()?.target) return 'right';
    return option === picked ? 'wrong' : null;
  }

  protected async next(): Promise<void> {
    this.picked.set(null);
    this.index.update((i) => i + 1);
    if (this.finished()) await this.save();
  }

  protected restart(): void {
    this.rounds.set(makeRounds());
    this.index.set(0);
    this.picked.set(null);
    this.results.set([]);
    this.lives.set(LIVES);
    this.saved.set('idle');
  }

  protected speak(): void {
    const r = this.round();
    if (r) void this.speech.speak(r.target.en);
  }

  private async save(): Promise<void> {
    if (!this.results().length) return;
    this.saved.set('saving');
    try {
      await this.api.saveScore('picture-quiz', 'mixed', this.results());
      this.saved.set('done');
    } catch {
      this.saved.set('failed');
    }
  }
}
