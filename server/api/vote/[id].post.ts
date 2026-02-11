import {
  addNormalBallot,
  addPersonBallot,
  getUserEntitlementStatus,
  getUserVoteStatus,
  getVoteMeta,
  setUserVoteStatus,
} from '#server/db/queries';
import { amountOfValidVotes } from '#shared/variables/vote';
import { errors } from '#server/variables/errors';
import { getUserIdForDb } from '#server/utils/userName';
import { voteOptions } from '#shared/variables/voteOptions';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId || typeof userId !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteData = await readValidatedBody(event, VoteSubmission.parse);

  const [voteMeta, isEntitled, hasVoted] = await Promise.all([
    getVoteMeta(voteId),
    getUserEntitlementStatus(voteId, userId),
    getUserVoteStatus(voteId, userId),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];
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
