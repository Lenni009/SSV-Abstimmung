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

// who voted for who (Person3 was voted for by [Person1, Person2, Person3])
// if secret: Person3, 3
type PersonVoteResults = {
  isSecret: boolean;
  results: Record<string, string[] | number>;
};

// who voted how (agree, [Person1, Person2])
// if secret: isAgree: 4, isDisagree...
interface NormalVoteResults {
  isSecret: boolean;
  results: {
    isAgree: string[] | number;
    isDisgree: string[] | number;
    isAbstention: string[] | number;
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
