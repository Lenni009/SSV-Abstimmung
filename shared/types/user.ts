import { z } from 'zod';

export const UserPublicId = z.uuidv7();
export type UserPublicId = z.infer<typeof UserPublicId>;

export const UserNameObj = z.object({
  userName: z.string().trim().nonempty(),
  isNameChanged: z.boolean(),
});
export type UserNameObj = z.infer<typeof UserNameObj>;

export const PublicUserObj = UserNameObj.partial().extend({
  userPublicId: UserPublicId,
});
export type PublicUserObj = z.infer<typeof PublicUserObj>;

const UserObj = PublicUserObj.extend({
  isEntitled: z.boolean(),
});
export type UserObj = z.infer<typeof UserObj>;

export const KeycloakUserData = z.object({
  name: z.string().trim().nonempty(),
  email: z.email(),
});
export type KeycloakUserData = z.infer<typeof KeycloakUserData>;

export type NameChangeStatusOverride = Record<string, number>;
