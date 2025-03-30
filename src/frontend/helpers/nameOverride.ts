import type { UserPublicId } from '@/shared/types/user';

export const overrideName = (
  userPublicId: UserPublicId,
  overrideData: Record<UserPublicId, string>
): string | undefined => overrideData[userPublicId];
