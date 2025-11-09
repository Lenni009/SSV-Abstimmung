import { getUserNameData } from '../db';
import { errors } from '../variables/errors';
import { nameOverrides } from '../variables/nameOverrides';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const nameData = await getUserNameData(userId);
  if (!nameData) throw errors['Not Found'];

  const { userName, customName, changedAt } = nameData;
  return {
    userName: customName ?? userName,
    isNameChanged: Boolean(customName) && (nameOverrides[userId] ?? 0) < changedAt,
  };
});
