import { z } from 'zod';
import { getUserVoteCreatorStatus, getVoteMeta, toggleVoteJoin } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const bodySchema = z.object({ newJoinStatus: z.boolean() });
  const { newJoinStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([getUserVoteCreatorStatus(voteId, userId), getVoteMeta(voteId)]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!isVoteCreator || voteMeta.hasStarted) throw errors.Forbidden;

  const isJoinEnabled = await toggleVoteJoin(voteId, newJoinStatus);
  return { isJoinEnabled };
});
