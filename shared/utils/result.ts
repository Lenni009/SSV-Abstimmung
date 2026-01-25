import { VoteResultsResponse } from '../types/results';
import { VoteMeta } from '../types/vote';

export const cleanVoteMeta = (voteMeta: unknown) => VoteMeta.parse(voteMeta);
export const cleanVoteResults = (voteResult: unknown) => VoteResultsResponse.parse(voteResult);
