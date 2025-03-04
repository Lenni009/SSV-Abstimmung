import { z } from 'zod';

export const LoginRequest = z.object({ userName: z.string() });
export type LoginRequest = z.infer<typeof LoginRequest>;
