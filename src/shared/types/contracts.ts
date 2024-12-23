// submits a normal vote with yes/no/abstain
export interface NormalVoteSubmission {
  voteType: 'normal';
  isAgree: boolean;
  isDisagree: boolean;
  isAbstain: boolean;
}

// submits a ballot for a person
export interface PersonVoteSubmission {
  voteType: 'person';
  votes: string[];
}

export type VoteSubmission = NormalVoteSubmission | PersonVoteSubmission;

// requests whether the user has already voted
export interface VoteRequest {
  voteId: number;
}

export interface VoteResponse {
  hasVoted: boolean;
}

interface BaseVoteResultsResponse {
  title: string;
  isSecret: boolean;
  board: string;
  voteCreator: string;
  voteCreationTimestamp: number;
}

interface PersonVoteResults extends BaseVoteResultsResponse {
  voteType: 'person';
  // how many voted for which candidate
  voteNumbers: Record<string, number>;
  // what each voter voted for
  results: {
    // if secret: userId is null
    userId: string | null;
    // whether they couldn't vote due to early vote closing or whether they just abstained
    hasVoted: boolean;
    votes: (string | null)[];
  }[];
}

interface NormalVoteResults extends BaseVoteResultsResponse {
  voteType: 'normal';
  // how many voted for which option
  voteNumbers: Record<string, number>;
  // what each voter voted for
  results: {
    // if secret: userId is null
    userId: string | null;
    // whether they couldn't vote due to early vote closing or whether they just abstained. This is important for the counting on the frontend
    hasVoted: boolean;
    // the string is populated by the backend, so smth like "Ja", "Nein", "Enthaltung"
    vote: string;
  }[];
}

export type VoteResultsResponse = PersonVoteResults | NormalVoteResults;

// data to create a new vote on the server
export interface VoteCreationRequest {
  title: string;
  board: string;
  isSecret: boolean;
  isPersonVote: boolean;
  candidates: string[]; // expected to be present if isPersonVote is `true`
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
