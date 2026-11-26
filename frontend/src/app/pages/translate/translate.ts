import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService, errorMessage } from '../../core/api.service';
import { LANGUAGES, LangCode } from '../../core/languages';
import { SpeechService } from '../../core/speech.service';
import { storage } from '../../core/storage';
import { ALL_WORDS } from '../../core/words';
import { BottomNav } from '../../shared/bottom-nav';
import { Icon } from '../../shared/icon';

/** Recent translations and saved words are stored as Bulgarian–English pairs. */
interface Recent {
  bg: string;
  en: string;
}

const RECENT_KEY = 'recent-translations';

// Speech-to-text exists in Chrome; Android's WebView does not have it, so the mic is hidden there.
type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: { 0: { transcript: string } }[] }) => void) | null;
  onend: (() => void) | null;
  start(): void;
};
const Recognition: SpeechRecognitionCtor | undefined =
  (globalThis as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ??
  (globalThis as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
    .webkitSpeechRecognition;

@Component({
  selector: 'app-translate',
  imports: [RouterLink, BottomNav, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './translate.html',
  styleUrl: './translate.scss',
})
export class TranslatePage {
  private readonly api = inject(ApiService);
  private readonly speech = inject(SpeechService);

  protected readonly from = signal<LangCode>('bg');
  protected readonly to = signal<LangCode>('en');
  protected readonly fromLang = computed(() => LANGUAGES[this.from()]);
  protected readonly toLang = computed(() => LANGUAGES[this.to()]);

  protected readonly text = signal('');
  protected readonly result = signal<{ source: string; translation: string } | null>(null);
  /** The current word and its translation as a Bulgarian–English pair, for saving. */
  private readonly pair = computed<Recent | null>(() => {
    const r = this.result();
    if (!r) return null;
    const byLang = (code: LangCode) =>
      this.from() === code ? r.source : this.to() === code ? r.translation : '';
    const pair = { bg: byLang('bg'), en: byLang('en') };
    return pair.bg && pair.en ? pair : null;
  });
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly saved = signal(false);
  protected readonly listening = signal(false);
  protected readonly recent = signal<Recent[]>([]);
  protected readonly canListen = !!Recognition;

  /** Picture and pronunciation when the word is in the built-in list. */
  protected readonly known = computed(() => {
    const en = this.pair()?.en.toLowerCase();
    return en ? (ALL_WORDS.find((w) => w.en === en) ?? null) : null;
  });

  constructor() {
    storage.get<Recent[]>(RECENT_KEY).then((r) => this.recent.set(r ?? []));
  }

  protected swap(): void {
    const r = this.result();
    const from = this.from();
    this.from.set(this.to());
    this.to.set(from);
    if (r) {
      this.text.set(r.translation);
      this.result.set({ source: r.translation, translation: r.source });
    }
  }

  protected onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
    this.error.set('');
  }

  protected async translate(event?: Event): Promise<void> {
    event?.preventDefault();
    const text = this.text().trim();
    if (!text || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    this.saved.set(false);
    try {
      const res = await this.api.translate(text, this.from(), this.to());
      this.result.set({ source: text, translation: res.translation });
      const pair = this.pair();
      if (pair) await this.remember(pair);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  protected listen(): void {
    if (!Recognition || this.listening()) return;
    const rec = new Recognition();
    rec.lang = this.fromLang().voice;
    rec.interimResults = false;
    rec.onresult = (e) => {
      this.text.set(e.results[0][0].transcript);
      void this.translate();
    };
    rec.onend = () => this.listening.set(false);
    this.listening.set(true);
    rec.start();
  }

  protected speakResult(): void {
    const r = this.result();
    if (r) void this.speech.speak(r.translation, this.to());
  }

  protected async save(): Promise<void> {
    const pair = this.pair();
    if (!pair) return;
    try {
      await this.api.saveWord(pair.bg, pair.en);
      this.saved.set(true);
    } catch (err) {
      this.error.set(errorMessage(err));
    }
  }

  protected pickRecent(item: Recent): void {
    this.from.set('bg');
    this.to.set('en');
    this.text.set(item.bg);
    this.result.set({ source: item.bg, translation: item.en });
    this.saved.set(false);
  }

  private async remember(item: Recent): Promise<void> {
    const key = (r: Recent) => `${r.bg.toLowerCase()}|${r.en.toLowerCase()}`;
    const list = [item, ...this.recent().filter((r) => key(r) !== key(item))].slice(0, 6);
    this.recent.set(list);
    await storage.set(RECENT_KEY, list);
  }
}
