import { z } from 'zod';
import { getUserIdFromPublicId, getUserVoteCreatorStatus, getVoteMeta, setBlockStatus } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const bodySchema = z.object({ userPublicId: UserPublicId, newBlockStatus: z.boolean() });
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const { userPublicId, newBlockStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, voteMeta, blockUserId] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteMeta(voteId),
    getUserIdFromPublicId(userPublicId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.Forbidden;
  if (!blockUserId) throw errors['Not Found'];

  const isBlocked = await setBlockStatus(voteId, blockUserId, newBlockStatus);
  return { isBlocked };
});
