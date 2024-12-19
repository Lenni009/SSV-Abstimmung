// submits a normal vote with yes/no/abstention
export interface VoteSubmission {
  voteId: number;
  isAgree: boolean;
  isDisagree: boolean;
  isAbstention: boolean;
}

// submits a ballot for a person
export interface PersonVoteSubmission {
  voteId: number;
  votes: string[];
}

// requests whether the user has already voted
export interface VoteRequest {
  voteId: number;
}

export interface VoteResponse {
  hasVoted: boolean;
}

// requests the results of the vote
export interface VoteResultRequest {
  voteId: number;
}

// who voted for who (Person1 voted for Person3)
// if secret: <random string>, Person3
type PersonVoteResults = Record<string, string>;

// who voted how (Person1, agree)
// if secret: <random string>, {...}
interface NormalVoteResults {
  [name: string]: {
    isAgree: boolean;
    isDisgree: boolean;
    isAbstention: boolean;
  };
}

export type VoteResultsResponse = PersonVoteResults | NormalVoteResults;

// data to create a new vote on the server
export interface VoteCreationRequest {
  title: string;
  board: string;
  isSecret: boolean;
  isPersonVote: boolean;
  candidates?: string[]; // expected to be present if isPersonVote is `true`
}

export interface LoginRequest {
  userName: string;
}
