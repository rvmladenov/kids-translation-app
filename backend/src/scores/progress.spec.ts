import { computeProgress, dayKey } from './progress.js';

const at = (iso: string) => new Date(iso);
const score = (iso: string, words: [string, boolean][]) => ({
  createdAt: at(iso),
  stars: words.filter(([, ok]) => ok).length * 10,
  words: words.map(([en, correct]) => ({ en, correct })),
});

describe('computeProgress', () => {
  // Wednesday 25 Nov 2026, 10:00 in Sofia
  const now = at('2026-11-25T08:00:00Z');

  it('returns zeros when nothing has been played', () => {
    expect(computeProgress([], now)).toEqual({
      stars: 0,
      learnedWords: [],
      streak: 0,
      todayCorrect: 0,
      dailyGoal: 10,
      week: [false, false, false, false, false, false, false],
    });
  });

  it('counts stars, unique learned words and today’s correct answers', () => {
    const p = computeProgress(
      [
        score('2026-11-25T07:00:00Z', [
          ['cat', true],
          ['Dog', true],
          ['sun', false],
        ]),
        score('2026-11-24T07:00:00Z', [
          ['dog', true],
          ['book', true],
        ]),
      ],
      now,
    );
    expect(p.stars).toBe(40);
    expect(p.learnedWords).toEqual(['book', 'cat', 'dog']);
    expect(p.todayCorrect).toBe(2);
  });

  it('keeps the streak alive when today is not played yet', () => {
    const p = computeProgress(
      [
        score('2026-11-24T07:00:00Z', [['a', true]]),
        score('2026-11-23T07:00:00Z', [['b', true]]),
      ],
      now,
    );
    expect(p.streak).toBe(2);
  });

  it('breaks the streak on a missed day', () => {
    const p = computeProgress(
      [
        score('2026-11-25T07:00:00Z', [['a', true]]),
        score('2026-11-23T07:00:00Z', [['b', true]]),
      ],
      now,
    );
    expect(p.streak).toBe(1);
  });

  it('marks the days of the current week (Monday first)', () => {
    const p = computeProgress(
      [
        score('2026-11-23T07:00:00Z', [['a', true]]),
        score('2026-11-25T07:00:00Z', [['b', true]]),
      ],
      now,
    );
    expect(p.week).toEqual([true, false, true, false, false, false, false]);
  });

  it('uses the Bulgarian calendar day', () => {
    // 23:30 UTC on the 24th is already the 25th in Sofia
    expect(dayKey(at('2026-11-24T23:30:00Z'))).toBe('2026-11-25');
  });
});
