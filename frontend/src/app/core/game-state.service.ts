import { Injectable, signal } from '@angular/core';
import { Progress, ScoreWord } from './models';

export interface ExamResult {
  topicId: string;
  words: ScoreWord[];
  /** Progress after saving, or null if saving failed (offline). */
  progress: Progress | null;
}

/** Hands the finished exam over to the Results screen. */
@Injectable({ providedIn: 'root' })
export class GameStateService {
  readonly lastExam = signal<ExamResult | null>(null);
}
