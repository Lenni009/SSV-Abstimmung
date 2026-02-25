import {
  connectUser,
  getUserExistsForVote,
  getUserIdFromEmailHash,
  getVoteMeta,
  setEntitlementStatus,
} from '#server/db/queries';
import { entitledPeoplePerBoard } from '#server/variables/entitledToVote';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [userExistsInDb, voteMeta, userId] = await Promise.all([
    getUserExistsForVote(voteId, emailHash),
    getVoteMeta(voteId),
    getUserIdFromEmailHash(emailHash),
  ]);
  if (!voteMeta || voteMeta.isDeleted || !userId) throw errors['Not Found'];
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
    (!entitledPeoplePerBoard[board]?.length || entitledPeoplePerBoard[board]?.includes(emailHash))
  ) {
    await setEntitlementStatus(voteId, userId, true);
  }
});
