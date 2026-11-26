import { z } from 'zod';
import { GAMES } from './score.schema.js';

export const createScoreSchema = z
  .object({
    game: z.enum(GAMES),
    topic: z.string().trim().min(1).max(40),
    words: z
      .array(
        z.object({
          bg: z.string().trim().min(1).max(60),
          en: z.string().trim().min(1).max(60),
          answer: z.string().trim().max(60).default(''),
          correct: z.boolean(),
        }),
      )
      .min(1)
      .max(50),
    durationSeconds: z.number().int().min(0).max(86_400).optional(),
    examId: z.string().trim().min(1).max(64).optional(),
  })
  .strict();
export type CreateScoreDto = z.infer<typeof createScoreSchema>;
