import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { LangCode } from './languages';
import {
  ExamSettings,
  Game,
  Progress,
  SavedScore,
  SavedWord,
  ScoreWord,
  TranslateResult,
} from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  translate(text: string, from: LangCode, to: LangCode): Promise<TranslateResult> {
    return firstValueFrom(
      this.http.post<TranslateResult>(`${this.url}/translate`, { text, from, to }),
    );
  }

  saveScore(
    game: Game,
    topic: string,
    words: ScoreWord[],
    extra: { durationSeconds?: number; examId?: string } = {},
  ) {
    return firstValueFrom(
      this.http.post<{ score: SavedScore; progress: Progress }>(`${this.url}/scores`, {
        game,
        topic,
        words,
        ...extra,
      }),
    );
  }

  examSettings(): Promise<ExamSettings> {
    return firstValueFrom(this.http.get<ExamSettings>(`${this.url}/settings/exam`));
  }

  /** Admin only. */
  updateExamSettings(settings: ExamSettings): Promise<ExamSettings> {
    return firstValueFrom(this.http.put<ExamSettings>(`${this.url}/settings/exam`, settings));
  }

  progress(): Promise<Progress> {
    return firstValueFrom(this.http.get<Progress>(`${this.url}/scores/me/progress`));
  }

  history(): Promise<SavedScore[]> {
    return firstValueFrom(this.http.get<SavedScore[]>(`${this.url}/scores/me`));
  }

  savedWords(): Promise<SavedWord[]> {
    return firstValueFrom(this.http.get<SavedWord[]>(`${this.url}/words/me`));
  }

  saveWord(bg: string, en: string): Promise<SavedWord> {
    return firstValueFrom(this.http.post<SavedWord>(`${this.url}/words/me`, { bg, en }));
  }
}

/** A short Bulgarian message for an API error, for kids and parents. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) return 'Няма връзка със сървъра. Провери интернета.';
    if (err.status === 401) return 'Грешно потребителско име или парола.';
    if (err.status === 403) return 'Нямаш права за това.';
    if (err.status === 409) return 'Това потребителско име вече е заето.';
    if (err.status === 429) return 'Твърде много опити. Изчакай минутка.';
    if (err.status === 400) {
      const msg = (err.error as { message?: string | string[] } | null)?.message;
      return Array.isArray(msg) ? msg.join(', ') : (msg ?? 'Провери въведените данни.');
    }
  }
  return 'Нещо се обърка. Опитай пак.';
}
