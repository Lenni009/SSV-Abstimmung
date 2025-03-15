import type { UserPublicId } from './user';
import type { VoteDataWithIndex } from './vote';

interface PublicUserObj {
  // Firstname Lastname
  userName: string;
  // index in the DB
  userPublicId: UserPublicId;
}

export interface VoteResultDetails extends PublicUserObj {
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: boolean;
  // what they voted for
  vote: (string | null)[];
}

export interface VoteResultsResponse {
  presentPeople: PublicUserObj[];
  voteNumbers: Record<string, number>;
  autoAbstainAmount: number;
  voteDetails?: VoteResultDetails[];
}

export type VoteResults = VoteDataWithIndex & VoteResultsResponse;
