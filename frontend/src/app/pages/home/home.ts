import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { Progress } from '../../core/models';
import { SpeechService } from '../../core/speech.service';
import { wordOfTheDay } from '../../core/words';
import { BottomNav } from '../../shared/bottom-nav';
import { Icon, IconName } from '../../shared/icon';
import { Mascot } from '../../shared/mascot';

interface Tile {
  link: string;
  title: string;
  sub: string;
  icon: IconName;
  bg: string;
  iconBg: string;
  subColor: string;
}

@Component({
  selector: 'app-home',
  imports: [RouterLink, BottomNav, Icon, Mascot],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomePage {
  private readonly api = inject(ApiService);
  private readonly speech = inject(SpeechService);
  protected readonly user = inject(AuthService).user;

  protected readonly progress = signal<Progress | null>(null);
  protected readonly word = wordOfTheDay();

  protected readonly goalPct = computed(() => {
    const p = this.progress();
    return p ? Math.min(100, Math.round((p.todayCorrect / p.dailyGoal) * 100)) : 0;
  });

  protected readonly tiles: Tile[] = [
    {
      link: '/translate',
      title: 'Превод',
      sub: 'Пиши или говори',
      icon: 'translate',
      bg: 'var(--blue-soft)',
      iconBg: 'var(--blue)',
      subColor: 'var(--ink-soft)',
    },
    {
      link: '/exam',
      title: 'Изпит',
      sub: 'Преведи думите',
      icon: 'exam',
      bg: 'var(--orange-soft)',
      iconBg: 'var(--orange)',
      subColor: 'var(--orange-ink)',
    },
    {
      link: '/flashcards',
      title: 'Карти',
      sub: 'Обърни и запомни',
      icon: 'cards',
      bg: 'var(--green-soft)',
      iconBg: 'var(--green)',
      subColor: 'var(--green-ink)',
    },
    {
      link: '/picture-quiz',
      title: 'Картинки',
      sub: 'Познай думата',
      icon: 'picture',
      bg: 'var(--purple-soft)',
      iconBg: 'var(--purple)',
      subColor: 'var(--purple-ink)',
    },
  ];

  constructor() {
    this.api.progress().then(
      (p) => this.progress.set(p),
      () => this.progress.set(null), // offline: show zeros, games still work
    );
  }

  protected speak(): void {
    void this.speech.speak(this.word.en);
  }
}
