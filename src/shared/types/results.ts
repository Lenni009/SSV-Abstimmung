import { z } from 'zod';
import { amountOfValidVotes } from '../variables/vote';

export const VoteResultsMetaResponse = z.object({
  title: z.string(),
  isSecret: z.boolean(),
  isPersonVote: z.boolean(),
  board: z.string(),
  voteCreator: z.string(),
  voteCreationTimestamp: z.number().int().positive(),
  // important for downloadable csv
  presentPeople: z.string().array(),
});
export type VoteResultsMetaResponse = z.infer<typeof VoteResultsMetaResponse>;

// what each voter voted for
const PersonVoteResult = z.string().nullable().array().max(amountOfValidVotes);
type PersonVoteResult = z.infer<typeof PersonVoteResult>;

export const VoteResultDetails = z.object({
  // if secret: userId is null
  userId: z.string().nullable(),
  // whether they couldn't vote due to early vote closing or whether they just abstained
  hasVoted: z.boolean(),
  vote: PersonVoteResult,
});
export type VoteResultDetails = z.infer<typeof VoteResultDetails>;

// FIXME: for some reason extending the VoteResultsMetaResponse object doesn't work. It works fine when they are copied into one interface
export const VoteResultsResponse = VoteResultsMetaResponse.extend({
  voteNumbers: z.record(z.string(), z.number()),
  autoAbstainAmount: z.number(),
  voteDetails: VoteResultDetails.array(),
}).partial({ voteDetails: true });
export type VoteResultsResponse = z.infer<typeof VoteResultsResponse>;
