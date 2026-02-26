import { getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';
import { setEntitlementStatus } from '#server/db/updates';
import { z } from 'zod';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const bodySchema = z.object({ userPublicId: UserPublicId, newEntitlementStatus: z.boolean() });
  const [{ id: voteId }, { userPublicId, newEntitlementStatus }] = await Promise.all([
    getValidatedRouterParams(event, Id.parse),
    readValidatedBody(event, bodySchema.parse),
  ]);

  const [isVoteCreator, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.Forbidden;

  const isEntitled = await setEntitlementStatus(voteId, userPublicId, newEntitlementStatus);
  return { isEntitled };
});
