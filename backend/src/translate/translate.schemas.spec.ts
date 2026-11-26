import { translateSchema } from './translate.schemas.js';

describe('translateSchema', () => {
  it('accepts both directions between Bulgarian and English', () => {
    expect(
      translateSchema.parse({ text: ' куче ', from: 'bg', to: 'en' }),
    ).toEqual({ text: 'куче', from: 'bg', to: 'en' });
    expect(
      translateSchema.parse({ text: 'dog', from: 'en', to: 'bg' }),
    ).toEqual({ text: 'dog', from: 'en', to: 'bg' });
  });

  it('defaults to Bulgarian → English', () => {
    expect(translateSchema.parse({ text: 'куче' })).toMatchObject({
      from: 'bg',
      to: 'en',
    });
  });

  it('rejects unknown languages and same-language pairs', () => {
    expect(
      translateSchema.safeParse({ text: 'Hund', from: 'de', to: 'en' }).success,
    ).toBe(false);
    expect(
      translateSchema.safeParse({ text: 'dog', from: 'en', to: 'en' }).success,
    ).toBe(false);
  });
});
