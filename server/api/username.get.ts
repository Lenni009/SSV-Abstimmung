import { getUserNameData } from '../db/queries';
import { getUserNameReturnObj } from '../utils/userName';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const nameData = await getUserNameData(userId);
  if (!nameData) throw errors['Not Found'];

  const userObj = getUserNameReturnObj(nameData, userId);
  return userObj;
});
