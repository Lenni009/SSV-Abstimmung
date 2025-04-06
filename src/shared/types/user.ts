import { z } from 'zod';

export const UserPublicId = z.string().uuid();
export type UserPublicId = z.infer<typeof UserPublicId>;

export const PublicUserObj = z.object({
  userName: z.string().trim().nonempty().optional(),
  isChanged: z.number().int().nonnegative(),
  userPublicId: UserPublicId,
});
export type PublicUserObj = z.infer<typeof PublicUserObj>;

export const UserObj = PublicUserObj.extend({
  isBlocked: z.boolean(),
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

export type NameChangeStatusOverride = Record<string, number>;

export interface UserNameObj {
  userName: string;
  isChanged: boolean;
}
