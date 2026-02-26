import { closeVote, publishVote } from '#server/db/updates';
import { enterNormalAutoAbstain, enterPersonAutoAbstain } from '#server/db/inserts';
import { getAutoAbstainVoters, getUserVoteCreatorStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';
import { getUserIdForDb } from '#server/utils/userName';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [voteMeta, peopleNotVoted] = await Promise.all([getVoteMeta(voteId), getAutoAbstainVoters(voteId)]);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  const isVoteCreator = await getUserVoteCreatorStatus(voteId, emailHash);
  if (!isVoteCreator || !voteMeta.hasStarted) throw errors.Forbidden;

  const { isPersonVote, isSecret } = voteMeta;
  const autoAbstainEntries = peopleNotVoted.map(({ userId }) => {
    const userIdToEnterInDB = getUserIdForDb(isSecret, userId);
    // oxlint-disable-next-line unicorn/prefer-ternary ternary is not very readable here
    if (isPersonVote) {
      return enterPersonAutoAbstain(voteId, userIdToEnterInDB);
    } else {
      return enterNormalAutoAbstain(voteId, userIdToEnterInDB);
    }
  });

  const endVotePromises = [...autoAbstainEntries, closeVote(voteId)];
  if (!isSecret) endVotePromises.push(publishVote(voteId));
  await Promise.all(endVotePromises);
});
