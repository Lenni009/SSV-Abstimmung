import { errors } from '../variables/errors';
import { getUserNameData } from '../db/queries';
import { getUserNameReturnObj } from '../utils/userName';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const nameData = await getUserNameData(emailHash);
  if (!nameData) throw errors.notFound;

  const userObj = getUserNameReturnObj(nameData, emailHash);
  return userObj;
});
