import { VoteResults } from '@@/app/types/voteMeta';
import { VoteResultsResponse } from '../types/results';

export const cleanVoteResultsResponse = (voteResultResponse: VoteResultsResponse) =>
  VoteResultsResponse.parse(voteResultResponse);
export const cleanVoteResults = (voteResult: VoteResults) => VoteResults.safeParse(voteResult).data;
