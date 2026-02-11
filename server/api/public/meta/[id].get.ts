import { errors } from '#server/variables/errors';
import { getVoteMeta } from '#server/db/queries';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMeta = await getVoteMeta(voteId);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  return voteMeta;
});
