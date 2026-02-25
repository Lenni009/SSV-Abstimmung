import { generateVoteResult, getVoteResultData, queryResultData } from '#server/utils/result';
import { cleanVoteResultsResponse } from '#shared/utils/result';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);
  const { userId: emailHash } = event.context;

  const { voteMeta, autoAbstainVoters, presentPeople, isVoteCreator } = await queryResultData(voteId, emailHash);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  const { isSecret, isPersonVote, isClosed, isPublished } = voteMeta;

  if (!isClosed || (!isPublished && !isVoteCreator)) throw errors.Forbidden;

  const { voteResults, optionNames } = await getVoteResultData(voteId, isPersonVote);
  const resultData = generateVoteResult(voteResults, optionNames, isSecret, autoAbstainVoters, presentPeople);
  return cleanVoteResultsResponse(resultData);
});
