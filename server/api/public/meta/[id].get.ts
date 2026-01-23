import { getVoteMeta } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMetaData = await getVoteMeta(voteId);
  if (!voteMetaData || voteMetaData.isDeleted) throw errors['Not Found'];

  // removing isDeleted and isPublished from metadata api response
  const { isDeleted: _isDeleted, isPublished: _isPublished, ...voteMeta } = voteMetaData;
  return voteMeta;
});
