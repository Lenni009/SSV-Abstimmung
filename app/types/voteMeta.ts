export type VoteMeta = Omit<VoteData, 'isDeleted' | 'isPublished'>;
export type VoteResults = VoteMeta & VoteResultsResponse;
