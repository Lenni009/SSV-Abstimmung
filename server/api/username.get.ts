import { errors } from '../variables/errors';
import { getUserNameData } from '../db/queries';
import { getUserNameReturnObj } from '../utils/userName';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const nameData = await getUserNameData(emailHash);
  if (!nameData) throw errors['Not Found'];

  const userObj = getUserNameReturnObj(nameData, emailHash);
  return userObj;
});
