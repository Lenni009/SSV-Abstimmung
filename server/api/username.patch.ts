import { changeUserName } from '../db/updates';
import { errors } from '../variables/errors';
import { getUserNameData } from '../db/queries';
import { getUserNameReturnObj } from '../utils/userName';
import { z } from 'zod';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const bodySchema = z.object({ newName: z.string() });
  const [{ newName }, nameData] = await Promise.all([
    readValidatedBody(event, bodySchema.parse),
    getUserNameData(emailHash),
  ]);

  if (!nameData) throw errors['Not Found'];

  const nameToEnterInDb = nameData.userName === newName || !newName ? null : newName;
  const newNameData = await changeUserName(nameToEnterInDb, emailHash);
  if (!newNameData) throw errors['Not Found'];

  const userObj = getUserNameReturnObj(newNameData, emailHash);
  return userObj;
});
