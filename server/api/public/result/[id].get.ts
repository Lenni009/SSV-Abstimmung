import {
  getVoteMeta,
  getAutoAbstainVoters,
  getEntitledPeople,
  getCandidates,
  getPersonVoteResults,
  getNormalVoteResults,
  getUserVoteCreatorStatus,
} from '@@/server/db/queries';
import { errors } from '@@/server/variables/errors';
import { voteOptions } from '#shared/variables/voteOptions';

export default defineEventHandler(async (event) => {
  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);
  const { userId } = event.context;

  const [voteMeta, autoAbstainVoters, presentPeople, isVoteCreator] = await Promise.all([
    getVoteMeta(voteId),
    getAutoAbstainVoters(voteId),
    getEntitledPeople(voteId),
    getUserVoteCreatorStatus(voteId, userId ?? ''),
  ]);

  if (!voteMeta || voteMeta.isDeleted) throw errors['Not Found'];

  const { isSecret, isPersonVote, isClosed, isPublished } = voteMeta;

  if (!isClosed || (!isPublished && !isVoteCreator)) throw errors.Forbidden;

  if (isPersonVote) {
    const [candidates, personVoteResults] = await Promise.all([getCandidates(voteId), getPersonVoteResults(voteId)]);
    const candidateNames = candidates.map((candidate) => candidate.name);
    return generateVoteData(personVoteResults, candidateNames);
  } else {
    const normalVoteResults = await getNormalVoteResults(voteId);
    const transformedNormalVoteResults = normalVoteResults.map(convertToPersonVoteStructure);
    return generateVoteData(transformedNormalVoteResults, Object.values(voteOptions));
  }

  function generateVoteData(voteResults: PersonVote[], votingOptions: string[]): VoteResultsResponse {
    const voteNumbers = generateNumberResults(voteResults);

    for (const option of votingOptions) {
      voteNumbers[option] ??= 0;
    }

    const voteData: VoteResultsResponse = {
      presentPeople,
      autoAbstainAmount: autoAbstainVoters.length,
      voteNumbers: voteNumbers,
    };

    if (!isSecret) {
      const autoAbstainVoterIds = autoAbstainVoters.map(({ userId }) => userId);
      const voteDetails = voteResults.map((vote) => generateDetailItem(vote, autoAbstainVoterIds));
      voteData.voteDetails = voteDetails;
    }

    return voteData;
  }
});
