import { z } from 'zod';
import { changeUserName, getUserNameData } from '../db/queries';
import { errors } from '../variables/errors';
import { getUserNameReturnObj } from '../utils/userName';
import type { NameData } from '../types/name';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const bodySchema = z.object({ newName: z.string() });
  const { newName } = await readValidatedBody(event, bodySchema.parse);

  const nameData = await getUserNameData(userId);
  if (!nameData) throw errors['Not Found'];

  const nameToEnterInDb = nameData.userName === newName || !newName ? null : newName;
  const newNameData: NameData | undefined = await changeUserName(nameToEnterInDb, userId);
  if (!newNameData) throw errors['Not Found'];

  const userObj = getUserNameReturnObj(newNameData, userId);
  return userObj;
});
