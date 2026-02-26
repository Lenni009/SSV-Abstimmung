import { getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';
import { publishVote } from '#server/db/updates';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteMeta] = await Promise.all([
    getUserVoteCreatorStatus(voteId, emailHash),
    getVoteMeta(voteId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors.notFound;
  if (!isVoteCreator || !voteMeta.isClosed) throw errors.forbidden;

  await publishVote(voteId);
});
