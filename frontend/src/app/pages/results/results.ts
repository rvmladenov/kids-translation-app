import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { GameStateService } from '../../core/game-state.service';
import { SpeechService } from '../../core/speech.service';
import { Icon } from '../../shared/icon';

@Component({
  selector: 'app-results',
  imports: [RouterLink, Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './results.html',
  styleUrl: './results.scss',
})
export class ResultsPage {
  private readonly speech = inject(SpeechService);
  protected readonly user = inject(AuthService).user;
  protected readonly exam = inject(GameStateService).lastExam;

  protected readonly right = computed(() => this.exam()?.words.filter((w) => w.correct) ?? []);
  protected readonly wrong = computed(() => this.exam()?.words.filter((w) => !w.correct) ?? []);
  protected readonly total = computed(() => this.exam()?.words.length ?? 0);

  /** 1–3 stars: all right = 3, at least half = 2, otherwise 1. */
  protected readonly starCount = computed(() => {
    const ratio = this.total() ? this.right().length / this.total() : 0;
    return ratio === 1 ? 3 : ratio >= 0.5 ? 2 : 1;
  });

  protected readonly title = computed(() => {
    const name = this.user()?.displayName ?? '';
    return this.starCount() >= 2 ? `Браво, ${name}!` : `Добър опит, ${name}!`;
  });

  constructor() {
    // Opened directly (e.g. after an app restart): nothing to show.
    if (!this.exam()) void inject(Router).navigateByUrl('/exam');
  }

  protected speak(text: string): void {
    void this.speech.speak(text);
  }
}
