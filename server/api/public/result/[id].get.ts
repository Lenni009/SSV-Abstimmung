import { getCandidates, getPersonVoteResults, getNormalVoteResults } from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';
import { voteOptions } from '#shared/variables/voteOptions';
import { generateVoteData, queryResultData } from '@@/server/utils/result';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);
  const { userId } = event.context;

  const { voteMeta, autoAbstainVoters, presentPeople, isVoteCreator } = await queryResultData(voteId, userId);
  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  const { isSecret, isPersonVote, isClosed, isPublished } = voteMeta;

  if (!isClosed || (!isPublished && !isVoteCreator)) throw errors.Forbidden;

  if (isPersonVote) {
    const [candidates, personVoteResults] = await Promise.all([getCandidates(voteId), getPersonVoteResults(voteId)]);
    const candidateNames = candidates.map((candidate) => candidate.name);
    return generateVoteData(personVoteResults, candidateNames, isSecret, autoAbstainVoters, presentPeople);
  } else {
    const normalVoteResults = await getNormalVoteResults(voteId);
    const transformedNormalVoteResults = normalVoteResults.map(convertToPersonVoteStructure);
    return generateVoteData(
      transformedNormalVoteResults,
      Object.values(voteOptions),
      isSecret,
      autoAbstainVoters,
      presentPeople,
    );
  }
});
