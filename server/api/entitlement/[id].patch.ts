import { z } from 'zod';
import {
  getUserIdFromPublicId,
  getUserVoteCreatorStatus,
  getVoteMeta,
  setEntitlementStatus,
} from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const bodySchema = z.object({ userPublicId: UserPublicId, newEntitlementStatus: z.boolean() });
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const { userPublicId, newEntitlementStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, voteMeta, blockUserId] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteMeta(voteId),
    getUserIdFromPublicId(userPublicId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.Forbidden;
  if (!blockUserId) throw errors['Not Found'];

  const isEntitled = await setEntitlementStatus(voteId, blockUserId, newEntitlementStatus);
  return { isEntitled };
});
