import { getVoteMeta } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMeta = await getVoteMeta(voteId);
  if (!voteMeta) throw errors['Not Found'];
  return voteMeta;
});
