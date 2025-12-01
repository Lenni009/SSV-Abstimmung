import { getUserVoteStates, getVoteMeta } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [userVoteStates, voteMeta] = await Promise.all([getUserVoteStates(voteId), getVoteMeta(voteId)]);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  if (!voteMeta.hasStarted) throw errors.Forbidden;

  const totalAmount = userVoteStates.length;
  const usersWhoVoted = userVoteStates.filter(({ hasVoted }) => hasVoted).length;
  const usersWhoHaventVoted = totalAmount - usersWhoVoted;

  return { voted: usersWhoVoted, notVoted: usersWhoHaventVoted };
});
