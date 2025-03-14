import { z } from 'zod';

export const UserObj = z.object({
  userName: z.string(),
  isBlocked: z.boolean(),
  userIndex: z.number().int().positive(),
});
export type UserObj = z.infer<typeof UserObj>;

export const ConnectedUser = UserObj.extend({
  userId: z.string(),
});
export type ConnectedUser = z.infer<typeof ConnectedUser>;

export const UserData = z.object({
  name: z.string().trim().min(1),
  email: z.string().email(),
});
