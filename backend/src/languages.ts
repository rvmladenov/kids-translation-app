/**
 * Languages the app can translate between.
 * To add one, add its Google Translate code here (e.g. de: 'Deutsch')
 * and the same code in frontend/src/app/core/languages.ts.
 */
export const LANGUAGES = {
  bg: 'Български',
  en: 'English',
} as const;

export type LangCode = keyof typeof LANGUAGES;

export const LANG_CODES = Object.keys(LANGUAGES) as [LangCode, ...LangCode[]];
