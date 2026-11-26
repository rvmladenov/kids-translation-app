import { ALL_WORDS, TOPICS, isCorrect, sample, topicById, wordOfTheDay } from './words';

describe('words', () => {
  it('accepts answers regardless of case, spaces and articles', () => {
    expect(isCorrect('  Dog ', 'dog')).toBe(true);
    expect(isCorrect('the dog', 'dog')).toBe(true);
    expect(isCorrect('an apple', 'apple')).toBe(true);
    expect(isCorrect('dgo', 'dog')).toBe(false);
    expect(isCorrect('', 'dog')).toBe(false);
  });

  it('samples without repeats', () => {
    const picked = sample(ALL_WORDS, 6);
    expect(picked).toHaveLength(6);
    expect(new Set(picked.map((w) => w.en)).size).toBe(6);
  });

  it('falls back to the first topic for an unknown id', () => {
    expect(topicById('nope')).toBe(TOPICS[0]);
    expect(topicById('food').id).toBe('food');
  });

  it('has unique English words and enough words per topic for the games', () => {
    const en = ALL_WORDS.map((w) => w.en);
    expect(new Set(en).size).toBe(en.length);
    for (const t of TOPICS) expect(t.words.length).toBeGreaterThanOrEqual(6);
  });

  it('picks the same word of the day for the whole day', () => {
    expect(wordOfTheDay(new Date('2026-11-25T08:00:00Z'))).toBe(
      wordOfTheDay(new Date('2026-11-25T20:00:00Z')),
    );
  });
});
