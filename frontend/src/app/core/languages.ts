/**
 * Languages the app can translate between.
 * To add one, add an entry here and the same code in backend/src/languages.ts.
 * With more than two languages, the swap button on the Translate screen should become a picker.
 */
export const LANGUAGES = {
  bg: {
    name: 'Български',
    /** Text-to-speech voice */
    voice: 'bg-BG',
    /** Heading above the input when translating from this language */
    prompt: 'Напиши дума',
    /** Input placeholder */
    example: 'куче',
    /** Heading above the result when translating into this language */
    resultLabel: 'На български',
  },
  en: {
    name: 'English',
    voice: 'en-US',
    prompt: 'Type a word',
    example: 'dog',
    resultLabel: 'На английски',
  },
} as const;

export type LangCode = keyof typeof LANGUAGES;

export const LANG_CODES = Object.keys(LANGUAGES) as LangCode[];
