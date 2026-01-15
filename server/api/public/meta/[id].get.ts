import { getVoteMeta } from "@@/server/db/queries";
import { errors } from "@@/server/variables/errors";

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const voteMetaData = await getVoteMeta(voteId);
  if (!voteMetaData || voteMetaData.isDeleted) throw errors["Not Found"];
  const { isDeleted: _isDeleted, ...voteMeta } = voteMetaData; // removing isDeleted from metadata api response
  return voteMeta;
});
