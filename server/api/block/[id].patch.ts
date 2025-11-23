import { z } from 'zod';
import {
  getUserIdFromPublicId,
  getUserVoteCreatorStatus,
  getVoteActiveStatus,
  setBlockStatus,
} from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const bodySchema = z.object({ userPublicId: UserPublicId, newBlockStatus: z.boolean() });
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const { userPublicId, newBlockStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, voteActiveStatus, blockUserId] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteActiveStatus(voteId),
    getUserIdFromPublicId(userPublicId),
  ]);

  if (!voteActiveStatus) throw errors['Not Found'];
  if (!isVoteCreator || voteActiveStatus.hasStarted) throw errors.Forbidden;
  if (!blockUserId) throw errors['Not Found'];

  const isBlocked = await setBlockStatus(voteId, blockUserId, newBlockStatus);
  return { isBlocked };
});
