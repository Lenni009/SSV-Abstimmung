import { getUserIdFromEmailHash, getVoteMeta, ignoreVote } from '#server/db/queries';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [voteMeta, userId] = await Promise.all([getVoteMeta(voteId), getUserIdFromEmailHash(emailHash)]);
  if (!voteMeta || voteMeta.isDeleted || !userId) throw errors['Not Found'];

  await ignoreVote(userId, voteId);
});
