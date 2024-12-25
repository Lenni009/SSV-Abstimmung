import type { voteOptions } from '@/shared/variables/voteOptions';
import type { ValueOf } from './utility';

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

export interface BaseVoteResultsResponse {
  title: string;
  isSecret: boolean;
  board: string;
  voteCreator: string;
  voteCreationTimestamp: number;
  // how many voted for which option/candidate
  voteNumbers: Record<string, number>;
  presentPeople: string[];
}

interface VoteResultDetails {
  // if secret: userId is null
  userId: string | null;
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: boolean;
}

export interface PersonVoteResultDetails extends VoteResultDetails {
  votes: (string | null)[];
}

interface PersonVoteResults extends BaseVoteResultsResponse {
  voteType: 'person';
  // what each voter voted for
  results: PersonVoteResultDetails[];
}

export interface NormalVoteResultDetails extends VoteResultDetails {
  // the string is populated by the backend, so smth like "Ja", "Nein", "Enthaltung"
  vote: string;
}

interface NormalVoteResults extends BaseVoteResultsResponse {
  voteType: 'normal';
  // what each voter voted for
  results: NormalVoteResultDetails[];
}

export type VoteResultsResponse = PersonVoteResults | NormalVoteResults;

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
