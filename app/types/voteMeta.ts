export type VoteMeta = Omit<VoteData, 'isDeleted'>;
export type VoteResults = VoteMeta & VoteResultsResponse;
