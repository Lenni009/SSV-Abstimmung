import { z } from 'zod';
import { getUserVoteCreatorStatus, getVoteActiveStatus, toggleVoteJoin } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const bodySchema = z.object({ newJoinStatus: z.boolean() });
  const { newJoinStatus } = await readValidatedBody(event, bodySchema.parse);

  const [isVoteCreator, voteActiveStatus] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteActiveStatus(voteId),
  ]);

  if (!voteActiveStatus) throw errors['Not Found'];
  if (!isVoteCreator || voteActiveStatus.hasStarted) throw errors.Forbidden;

  const isJoinEnabled = await toggleVoteJoin(voteId, newJoinStatus);
  return { isJoinEnabled };
});
