/** Pure helpers that turn a user's saved scores into the numbers the app shows. */

export const STARS_PER_CORRECT = 10;
export const DAILY_GOAL = 10;
const TIME_ZONE = 'Europe/Sofia';

export interface ScoreLike {
  createdAt: Date;
  stars: number;
  words: { en: string; correct: boolean }[];
}

export interface Progress {
  stars: number;
  learnedWords: string[];
  /** Consecutive days with at least one game, ending today or yesterday. */
  streak: number;
  /** Correct words today, for the daily goal on the home screen. */
  todayCorrect: number;
  dailyGoal: number;
  /** Monday..Sunday of the current week: did the kid play that day? */
  week: boolean[];
}

/** Calendar day in Bulgaria as YYYY-MM-DD. */
export function dayKey(date: Date): string {
  return date.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
}

function addDays(key: string, days: number): string {
  const d = new Date(`${key}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function computeProgress(
  scores: ScoreLike[],
  now = new Date(),
): Progress {
  const days = new Set(scores.map((s) => dayKey(s.createdAt)));
  const today = dayKey(now);

  let streak = 0;
  let cursor = days.has(today) ? today : addDays(today, -1);
  while (days.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }

  const learned = new Set<string>();
  let todayCorrect = 0;
  for (const s of scores) {
    const isToday = dayKey(s.createdAt) === today;
    for (const w of s.words) {
      if (!w.correct) continue;
      learned.add(w.en.toLowerCase());
      if (isToday) todayCorrect++;
    }
  }

  const weekday = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // Monday = 0
  const monday = addDays(today, -weekday);
  const week = Array.from({ length: 7 }, (_, i) =>
    days.has(addDays(monday, i)),
  );

  return {
    stars: scores.reduce((sum, s) => sum + s.stars, 0),
    learnedWords: [...learned].sort(),
    streak,
    todayCorrect,
    dailyGoal: DAILY_GOAL,
    week,
  };
}
