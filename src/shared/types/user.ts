import { z } from 'zod';

export const UserObj = z.object({
  userName: z.string(),
  isBlocked: z.boolean(),
  userIndex: z.number().int().positive(),
});
export type UserObj = z.infer<typeof UserObj>;

export const ConnectedUser = z.object({
  userId: z.string(),
  userIndex: z.number(),
  userName: z.string(),
  isBlocked: z.boolean(),
});
export type ConnectedUser = z.infer<typeof ConnectedUser>;

export const UserData = z.object({
  name: z.string().trim().min(1),
  email: z.string().email(),
});
