import { getAutoAbstainVoters, getEntitledPeople, getUserVoteCreatorStatus, getVoteMeta } from '../db/queries';
import { generateNumberResults, generateDetailItem } from './dataTransform';
import type { VoteData } from '#shared/types/vote';

export function generateVoteData(
  voteResults: PersonVote[],
  votingOptions: string[],
  isSecret: boolean,
  autoAbstainVoters: {
    userId: string;
  }[],
  presentPeople: {
    userPublicId: string;
  }[],
): VoteResultsResponse {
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

export async function queryResultData(voteId: number, userId: string = '') {
  const [voteMeta, autoAbstainVoters, presentPeople, isVoteCreator] = await Promise.all([
    getVoteMeta(voteId),
    getAutoAbstainVoters(voteId),
    getEntitledPeople(voteId),
    getUserVoteCreatorStatus(voteId, userId),
  ]);
  return { voteMeta, autoAbstainVoters, presentPeople, isVoteCreator };
}

export function getCleanVoteMeta(voteMetaData: VoteData) {
  const { isDeleted: _isDeleted, isPublished: _isPublished, ...voteMeta } = voteMetaData;
  return voteMeta;
}
