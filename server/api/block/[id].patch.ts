import { z } from 'zod';
import { getUserIdFromPublicId, getUserVoteCreatorStatus, getVoteStartedStatus, setBlockStatus } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const bodySchema = z.object({ userPublicId: UserPublicId, newBlockStatus: z.boolean() });
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const { userPublicId, newBlockStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, hasVoteStarted, blockUserId] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteStartedStatus(voteId),
    getUserIdFromPublicId(userPublicId),
  ]);

  if (!isVoteCreator || hasVoteStarted) throw errors.Forbidden;
  if (!blockUserId) throw errors['Not Found'];

  const isBlocked = await setBlockStatus(voteId, blockUserId, newBlockStatus);
  return { isBlocked };
});
