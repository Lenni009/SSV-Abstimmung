import { getUserVoteEntitlementStatus, getVoteMeta, getCandidates } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isEntitled, voteMeta, candidates] = await Promise.all([
    getUserVoteEntitlementStatus(voteId, userId),
    getVoteMeta(voteId),
    getCandidates(voteId),
  ]);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (voteMeta.hasStarted && !isEntitled) throw errors.Forbidden;

  const data = VoteDataResponse.parse({ ...voteMeta, candidates });

  return data;
});
