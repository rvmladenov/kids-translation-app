import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SpeechService } from '../../core/speech.service';
import { TOPICS, Word, sample, topicById } from '../../core/words';
import { Icon } from '../../shared/icon';

const CARDS = 6;

@Component({
  selector: 'app-flashcards',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './flashcards.html',
  styleUrl: './flashcards.scss',
})
export class FlashcardsPage {
  private readonly api = inject(ApiService);
  private readonly speech = inject(SpeechService);

  readonly topicParam = input<string | undefined>(undefined, { alias: 'topic' });

  protected readonly topics = TOPICS;
  protected readonly topic = linkedSignal(() => topicById(this.topicParam() ?? 'food'));
  /** The cards of this round, in their original order (for the progress dots). */
  protected readonly deck = linkedSignal<Word[]>(() => sample(this.topic().words, CARDS));
  /** Cards still to go; "Още веднъж" moves a card to the back. */
  protected readonly queue = linkedSignal<Word[]>(() => [...this.deck()]);
  protected readonly known = linkedSignal<Set<string>>(() => (this.deck(), new Set()));
  /** Words the kid needed to see again: they don't count as correct. */
  protected readonly repeated = linkedSignal<Set<string>>(() => (this.deck(), new Set()));
  protected readonly flipped = signal(false);
  protected readonly saved = signal<'idle' | 'saving' | 'done' | 'failed'>('idle');

  protected readonly card = computed(() => this.queue()[0] ?? null);
  protected readonly position = computed(() => this.known().size + 1);

  protected pickTopic(id: string): void {
    this.topic.set(topicById(id));
    this.flipped.set(false);
    this.saved.set('idle');
  }

  protected flip(): void {
    const turningToBack = !this.flipped();
    this.flipped.set(turningToBack);
    const card = this.card();
    if (turningToBack && card) void this.speech.speak(card.en);
  }

  protected again(): void {
    const card = this.card();
    if (!card) return;
    this.repeated.update((s) => new Set(s).add(card.en));
    this.queue.update(([first, ...rest]) => [...rest, first]);
    this.flipped.set(false);
  }

  protected async knowIt(): Promise<void> {
    const card = this.card();
    if (!card) return;
    this.known.update((s) => new Set(s).add(card.en));
    this.queue.update(([, ...rest]) => rest);
    this.flipped.set(false);
    if (this.queue().length === 0) await this.save();
  }

  protected restart(): void {
    this.deck.set(sample(this.topic().words, CARDS));
    this.flipped.set(false);
    this.saved.set('idle');
  }

  protected speak(event: Event, text: string): void {
    event.stopPropagation();
    void this.speech.speak(text);
  }

  private async save(): Promise<void> {
    this.saved.set('saving');
    const words = this.deck().map((w) => ({
      bg: w.bg,
      en: w.en,
      answer: '',
      correct: !this.repeated().has(w.en),
    }));
    try {
      await this.api.saveScore('flashcards', this.topic().id, words);
      this.saved.set('done');
    } catch {
      this.saved.set('failed');
    }
  }
}
