import { PublicUserObj } from './user';
import { z } from 'zod';

export const VoteResultDetails = PublicUserObj.extend({
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: z.boolean(),
  // what they voted for
  vote: z.string().nullable().array(),
});
export type VoteResultDetails = z.infer<typeof VoteResultDetails>;

// new properties must not be added to this object, otherwise the results hash will change
export const VoteResultsResponse = z.object({
  presentPeople: PublicUserObj.array(),
  autoAbstainAmount: z.number(),
  voteNumbers: z.record(z.string(), z.number()),
  voteDetails: VoteResultDetails.array().optional(),
});
export type VoteResultsResponse = z.infer<typeof VoteResultsResponse>;
