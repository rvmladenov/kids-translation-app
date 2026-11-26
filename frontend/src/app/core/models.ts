import { LangCode } from './languages';

/** Shapes returned by the backend (backend/src). */

export type Role = 'user' | 'admin';

export interface User {
  id: string;
  username: string;
  displayName: string;
  role: Role;
}

export interface AuthResult {
  token: string;
  user: User;
}

export type Game = 'exam' | 'flashcards' | 'picture-quiz';

export interface ScoreWord {
  bg: string;
  en: string;
  answer: string;
  correct: boolean;
}

export interface Progress {
  stars: number;
  learnedWords: string[];
  streak: number;
  todayCorrect: number;
  dailyGoal: number;
  /** Monday..Sunday of this week */
  week: boolean[];
}

export interface SavedScore {
  _id: string;
  game: Game;
  topic: string;
  correct: number;
  total: number;
  stars: number;
  words: ScoreWord[];
  createdAt: string;
}

export interface TranslateResult {
  text: string;
  translation: string;
  from: LangCode;
  to: LangCode;
  cached: boolean;
}

export interface ExamSettings {
  /** 0 = no limit */
  timeLimitMinutes: number;
}

export interface SavedWord {
  _id: string;
  bg: string;
  en: string;
}
