import { formatTime } from './word-exam';

describe('formatTime', () => {
  it('shows minutes and two-digit seconds', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(9.7)).toBe('0:09');
    expect(formatTime(75)).toBe('1:15');
    expect(formatTime(300)).toBe('5:00');
    expect(formatTime(-3)).toBe('0:00');
  });
});
