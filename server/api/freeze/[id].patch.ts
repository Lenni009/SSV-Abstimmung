import { getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';
import { toggleVoteJoin } from '#server/db/updates';
import { z } from 'zod';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const bodySchema = z.object({ newJoinStatus: z.boolean() });
  const [{ id: voteId }, { newJoinStatus }] = await Promise.all([
    getValidatedRouterParams(event, Id.parse),
    readValidatedBody(event, bodySchema.parse),
  ]);

  const [isVoteCreator, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors.notFound;
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.forbidden;

  const isJoinEnabled = await toggleVoteJoin(voteId, newJoinStatus);
  return { isJoinEnabled };
});
