import { VoteResultsResponse } from '../types/results';
import { VoteResults } from '@@/app/types/voteMeta';

export const cleanVoteResultsResponse = (voteResultResponse: VoteResultsResponse) =>
  VoteResultsResponse.parse(voteResultResponse);
export const cleanVoteResults = (voteResult: VoteResults) => VoteResults.safeParse(voteResult).data;
