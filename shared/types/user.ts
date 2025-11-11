import { z } from 'zod';

export const UserPublicId = z.uuid({ version: 'v7' });
export type UserPublicId = z.infer<typeof UserPublicId>;

const UserNameObj = z
  .object({
    userName: z.string().trim().nonempty(),
    isNameChanged: z.boolean(),
  })
  .partial();
export type UserNameObj = z.infer<typeof UserNameObj>;

const PublicUserObj = UserNameObj.extend({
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

export const KeycloakUserData = z.object({
  name: z.string().trim().nonempty(),
  email: z.email(),
});
export type KeycloakUserData = z.infer<typeof KeycloakUserData>;

export type NameChangeStatusOverride = Record<string, number>;
