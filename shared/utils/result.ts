import { VoteResultsResponse } from '../types/results';
import { type VoteData, VoteMeta } from '../types/vote';

export const cleanVoteMeta = (voteMeta: VoteData) => VoteMeta.parse(voteMeta);
export const cleanVoteResults = (voteResult: VoteResultsResponse) => VoteResultsResponse.parse(voteResult);
