import { z } from 'zod';

export const UserObj = z.object({ userId: z.string(), isBlocked: z.boolean() });
export type UserObj = z.infer<typeof UserObj>;

export const ConnectedUser = z.object({
  userId: z.string(),
  userIndex: z.number(),
  userName: z.string(),
  isBlocked: z.boolean(),
});
export type ConnectedUser = z.infer<typeof ConnectedUser>;
