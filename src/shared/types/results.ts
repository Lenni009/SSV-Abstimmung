import type { VoteData } from './vote';

export interface VoteResultDetails {
  // if secret: userId is null
  userId: string | null;
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: boolean;
  // what each voter voted for
  vote: (string | null)[];
}

export interface VoteResultsResponse {
  presentPeople: string[];
  voteNumbers: Record<string, number>;
  autoAbstainAmount: number;
  voteDetails?: VoteResultDetails[];
}

export type VoteResults = VoteData & VoteResultsResponse;
