import { getVoteMeta, ignoreVote } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMeta = await getVoteMeta(voteId);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  await ignoreVote(userId, voteId);
});
