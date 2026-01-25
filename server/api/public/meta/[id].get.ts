import { getVoteMeta } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMetaData = await getVoteMeta(voteId);
  if (!voteMetaData || voteMetaData.isDeleted) throw errors['Not Found'];

  // removing hash-breaking properties from metadata api response
  const voteMeta = getCleanVoteMeta(voteMetaData);
  return voteMeta;
});
