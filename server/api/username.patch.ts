import { z } from 'zod';
import { changeUserName, getUserNameData } from '../db';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const bodySchema = z.object({ newName: z.string() });
  const { newName } = await readValidatedBody(event, bodySchema.parse);

  const nameData = await getUserNameData(userId);
  if (!nameData) throw errors['Not Found'];

  const newNameData = await changeUserName(nameData.userName === newName || !newName ? null : newName, userId);
  if (!newNameData) throw errors['Not Found'];

  const { userName, customName } = newNameData;

  return { userName: customName ?? userName, isNameChanged: Boolean(customName) && userName !== customName };
});
