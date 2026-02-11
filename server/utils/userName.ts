import type { NameData } from '../types/name';
import { nameOverrides } from '../variables/nameOverrides';

export const getUserNameReturnObj = ({ userName, customName, changedAt }: NameData, userId: string) => ({
  userName: customName ?? userName,
  isNameChanged: Boolean(customName) && (nameOverrides[userId] ?? 0) < changedAt,
});

export const getUserIdForDb = (isSecret: boolean, userId: string) => (isSecret ? null : userId);
