import { connectUser, getUserExistsForVote, getVoteMeta, setEntitlementStatus } from '@@/server/db/queries';
import { entitledPeoplePerBoard } from '@@/server/variables/entitledToVote';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
    if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [userExistsInDb, voteMeta] = await Promise.all([getUserExistsForVote(voteId, userId), getVoteMeta(voteId)]);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
  const { board, hasStarted, isJoinEnabled } = voteMeta;

  if (hasStarted) throw errors.Forbidden;

  try {
    await connectUser(voteId, userId);
  } catch {
    throw errors['Not Found'];
  }

  // make someone entitled if (they don't exist in the DB (just joined) AND join is enabled AND (the allow list is empty OR the person is on the allow list))
  if (
    !userExistsInDb &&
    isJoinEnabled &&
    (!entitledPeoplePerBoard[board]?.length || entitledPeoplePerBoard[board]?.includes(userId))
  ) {
    await setEntitlementStatus(voteId, userId, true);
  }
});
