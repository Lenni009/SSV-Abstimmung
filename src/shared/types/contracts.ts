import type { voteOptions } from '@/shared/variables/voteOptions';
import type { ValueOf } from './utility';
import type { normalVotes, personVotes } from '@/api/db/schema';

export type NormalVote = Omit<typeof normalVotes.$inferSelect, 'id' | 'voteId'>;
export type PersonVote = Omit<typeof personVotes.$inferSelect, 'id' | 'voteId'>;

// submits a normal vote with yes/no/abstain
export interface NormalVoteSubmission {
  voteType: 'normal';
  vote: ValueOf<typeof voteOptions>;
}

// submits a ballot for a person
export interface PersonVoteSubmission {
  voteType: 'person';
  votes: string[];
}

export type VoteSubmission = NormalVoteSubmission | PersonVoteSubmission;

export interface VoteResponse {
  hasVoted: boolean;
}

export interface VoteResultsMetaResponse {
  title: string;
  isSecret: boolean;
  isPersonVote: boolean;
  board: string;
  voteCreator: string;
  voteCreationTimestamp: number;
  // important for downloadable csv
  presentPeople: string[];
}

// what each voter voted for
type PersonVoteResult = (string | null)[];

export interface VoteResultDetails {
  // if secret: userId is null
  userId: string | null;
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: boolean;
  vote: PersonVoteResult;
}

export interface VoteResultsResponse extends VoteResultsMetaResponse {
  // how many voted for which option/candidate
  voteNumbers: Record<string, number>;
  autoAbstainAmount: number;
  // if not secret: who voted for what
  voteDetails?: VoteResultDetails[];
}

// data to create a new vote on the server
export interface VoteCreationRequest {
  title: string;
  board: string;
  isSecret: boolean;
  isPersonVote: boolean;
  candidates: string[];
}

export interface VoteCreationResponse {
  voteId: number;
}

export interface LoginRequest {
  userName: string;
}

// data that is needed for voting
export interface VoteDataResponse {
  title: string;
  isPersonVote: boolean;
  candidates: string[];
  hasStarted: boolean;
  isClosed: boolean;
}

export interface UserBlockStatusResponse {
  isBlocked: boolean;
}

export interface UserObj {
  userId: string;
  isBlocked: boolean;
}

export interface VoteObject {
  id: number;
  title: string;
  board: string;
  timestamp: number;
}
