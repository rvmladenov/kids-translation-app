import { z } from 'zod';

export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Use only latin letters, numbers, _ . -'),
  displayName: z.string().trim().min(1).max(40),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100),
});
export type RegisterDto = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  username: z.string().trim().min(1),
  password: z.string().min(1),
});
export type LoginDto = z.infer<typeof loginSchema>;
