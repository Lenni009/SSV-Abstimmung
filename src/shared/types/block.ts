import { z } from 'zod';

export const UserBlockStatusResponse = z.object({ isBlocked: z.boolean() });
export type UserBlockStatusResponse = z.infer<typeof UserBlockStatusResponse>;
