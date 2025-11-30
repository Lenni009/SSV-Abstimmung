export type VoteResults = Omit<VoteData, 'isDeleted'> & VoteResultsResponse;
export type VoteMeta = Omit<VoteData, 'isDeleted'>;
