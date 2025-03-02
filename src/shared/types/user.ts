import { z } from 'zod';

export const UserObj = z.object({ userId: z.string(), isBlocked: z.boolean() });
export type UserObj = z.infer<typeof UserObj>;
