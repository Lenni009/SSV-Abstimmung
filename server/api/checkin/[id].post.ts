import { connectUser, getUserExistsForVote, getVoteMeta, setBlockStatus } from '@@/server/db/queries';
import { entitledPeoplePerBoard } from '@@/server/variables/entitledToVote';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [userExistsInDb, voteMeta] = await Promise.all([getUserExistsForVote(voteId, userId), getVoteMeta(voteId)]);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  const { board, hasStarted, isJoinEnabled } = voteMeta;

  if (hasStarted && !userExistsInDb) throw errors.Forbidden;

  try {
    await connectUser(voteId, userId);
  } catch {
    throw errors['Not Found'];
  }

  // block user if (joining is disabled AND the vote hasn't started yet) OR (they just joined AND are not in the allow list AND allow list is not empty)
  if (
    (!isJoinEnabled && !hasStarted) ||
    (!userExistsInDb && entitledPeoplePerBoard[board]?.length && !entitledPeoplePerBoard[board]?.includes(userId))
  ) {
    await setBlockStatus(voteId, userId, true);
  }
});
