import { getUserNameData } from '../db';
import type { NameData } from '../types/name';
import { getUserNameReturnObj } from '../utils/userName';
import { errors } from '../variables/errors';
import { nameOverrides } from '../variables/nameOverrides';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const nameData: NameData | undefined = await getUserNameData(userId);
  if (!nameData) throw errors['Not Found'];

  const userObj = getUserNameReturnObj(nameData, userId);
  return userObj;
});
