import { addNormalBallot, addPersonBallot } from '#server/db/inserts';
import { getUserEntitlementStatus, getUserIdFromEmailHash, getUserVoteStatus, getVoteMeta } from '#server/db/queries';
import { amountOfValidVotes } from '#shared/variables/vote';
import { errors } from '#server/variables/errors';
import { getUserIdForDb } from '#server/utils/userName';
import { setUserVoteStatus } from '#server/db/updates';
import { voteOptions } from '#shared/variables/voteOptions';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const [{ id: voteId }, voteData] = await Promise.all([
    getValidatedRouterParams(event, Id.parse),
    readValidatedBody(event, VoteSubmission.parse),
  ]);

  const [voteMeta, isEntitled, hasVoted, userId] = await Promise.all([
    getVoteMeta(voteId),
    getUserEntitlementStatus(voteId, emailHash),
    getUserVoteStatus(voteId, emailHash),
    getUserIdFromEmailHash(emailHash),
  ]);

  if (!voteMeta || voteMeta.isDeleted || !userId) throw errors['Not Found'];
  const { isSecret, hasStarted, isClosed, isPersonVote } = voteMeta;

  const voteInProgress = hasStarted && !isClosed;
  if (!voteInProgress || !isEntitled || hasVoted) throw errors.Forbidden;

  if ((isPersonVote && voteData.voteType !== 'person') || (!isPersonVote && voteData.voteType !== 'normal')) {
    throw errors['Bad Request'];
  }

  const userIdToEnterInDB = getUserIdForDb(isSecret, userId);
  if (voteData.voteType === 'normal') {
    if (!Object.values(voteOptions).includes(voteData.vote)) throw errors['Bad Request'];
    await addNormalBallot(voteId, userIdToEnterInDB, voteData);
  } else {
    voteData.votes = voteData.votes.slice(0, amountOfValidVotes).filter(Boolean);
    await addPersonBallot(voteId, userIdToEnterInDB, voteData);
  }
  await setUserVoteStatus(voteId, userId);
});
