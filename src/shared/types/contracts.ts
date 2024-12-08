// submits a normal vote with yes/no/abstention
export interface VoteSubmission {
  userId: string;
  voteId: string;
  isAgree: boolean;
  isDisagree: boolean;
  isAbstinence: boolean;
}

// submits a ballot for a person
export interface PersonVoteSubmission {
  userId: string;
  voteId: string;
  votes: string[];
}

// requests whether someone has already voted
export interface VoteRequest {
  userId: string;
  voteId: string;
}

export interface VoteResponse {
  hasVoted: boolean;
}

// requests the results of the vote
export interface VoteResultRequest {
  voteId: string;
}

// TODO: public votes should also display who voted for what
export interface VoteResultsResponse {
  votes: Record<string, number>;
}

// data to create a new vote on the server
interface PersonVote {
  isPersonVote: true;
  options: string[];
}

interface NormalVote {
  isPersonVote: false;
}

export interface BasicVoteRequest {
  title: string;
  isSecret: boolean;
}

export type VoteCreationRequest = BasicVoteRequest & (PersonVote | NormalVote);
