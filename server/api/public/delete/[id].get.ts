import { getVoteMeta } from '@@/server/db/queries';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMeta = await getVoteMeta(voteId);

  return Boolean(voteMeta?.isDeleted);
});
