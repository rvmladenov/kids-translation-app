import { z } from 'zod';
import { LANG_CODES } from '../languages.js';

export const translateSchema = z
  .object({
    // Kids translate words and short phrases; the cap keeps Google costs predictable.
    text: z.string().trim().min(1).max(100),
    from: z.enum(LANG_CODES).default('bg'),
    to: z.enum(LANG_CODES).default('en'),
  })
  .refine((v) => v.from !== v.to, {
    message: '"from" and "to" must be different',
  });
export type TranslateDto = z.infer<typeof translateSchema>;
