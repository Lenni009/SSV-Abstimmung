import { z } from 'zod';

export const UserPublicId = z.string().uuid();
export type UserPublicId = z.infer<typeof UserPublicId>;

export const UserObj = z.object({
  userName: z.string().trim().nonempty(),
  isBlocked: z.boolean(),
  userPublicId: UserPublicId,
});
export type UserObj = z.infer<typeof UserObj>;

export const ConnectedUser = UserObj.extend({
  userId: z.string().trim().nonempty(),
});
export type ConnectedUser = z.infer<typeof ConnectedUser>;

export const UserData = z.object({
  name: z.string().trim().nonempty(),
  email: z.string().trim().nonempty().email(),
});
