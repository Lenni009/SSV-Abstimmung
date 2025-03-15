import { z } from 'zod';

export const UserPublicId = z.string().uuid();
export type UserPublicId = z.infer<typeof UserPublicId>;

export const UserObj = z.object({
  userName: z.string(),
  isBlocked: z.boolean(),
  userPublicId: UserPublicId,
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
