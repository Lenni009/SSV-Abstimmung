// what each voter voted for
type PersonVoteResult = (string | null)[];

export interface VoteResultDetails {
  // if secret: userId is null
  userId: string | null;
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: boolean;
  vote: PersonVoteResult;
}

// this is not a zod object because Vue couldn't handle it. ("Unresolvable type reference or unsupported built-in utility type" z.infer<typeof VoteResultsResponse>)
export interface VoteResultsMetaResponse {
  title: string;
  isSecret: boolean;
  isPersonVote: boolean;
  board: string;
  voteCreator: string;
  voteCreationTimestamp: number;
  presentPeople: string[];
}

export interface VoteResultsResponse extends VoteResultsMetaResponse {
  voteNumbers: Record<string, number>;
  autoAbstainAmount: number;
  voteDetails?: VoteResultDetails[];
}
