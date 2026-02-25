import { generateDetailItem, generateNumberResults } from './dataTransform';
import {
  getAutoAbstainVoters,
  getCandidates,
  getEntitledPeople,
  getNormalVoteResults,
  getPersonVoteResults,
  getUserVoteCreatorStatus,
  getVoteMeta,
} from '../db/queries';
import type { VoteResultsResponse } from '#shared/types/results';
import { voteOptions } from '#shared/variables/voteOptions';

export function generateVoteResult(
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

export async function queryResultData(voteId: number, emailHash: string = '') {
  const [voteMeta, autoAbstainVoters, presentPeople, isVoteCreator] = await Promise.all([
    getVoteMeta(voteId),
    getAutoAbstainVoters(voteId),
    getEntitledPeople(voteId),
    getUserVoteCreatorStatus(voteId, emailHash),
  ]);
  return { voteMeta, autoAbstainVoters, presentPeople, isVoteCreator };
}

export async function getVoteResultData(
  voteId: number,
  isPersonVote: boolean,
): Promise<{ voteResults: PersonVote[]; optionNames: string[] }> {
  if (isPersonVote) {
    const [candidates, personVoteResults] = await Promise.all([getCandidates(voteId), getPersonVoteResults(voteId)]);
    return {
      voteResults: personVoteResults,
      optionNames: candidates.map(({ name }) => name),
    };
  }

  // if not person vote
  const normalVoteResults = await getNormalVoteResults(voteId);
  console.log(normalVoteResults)

  return {
    voteResults: normalVoteResults.map(convertToPersonVoteStructure),
    optionNames: Object.values(voteOptions),
  };
}
