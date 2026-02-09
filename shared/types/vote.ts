import type { normalVotes } from '@@/server/db/schema';
import { voteOptions } from '#shared/variables/voteOptions';
import { z } from 'zod';
import { amountOfValidVotes } from '../variables/vote';
import { PublicUserObj } from './user';
import type { UserPublicId } from './user';
import { voteDataInsertSchema, voteDataSelectSchema } from './dbSchema';

type NormalVoteRaw = Omit<typeof normalVotes.$inferSelect, 'id' | 'voteId'>;

const VoteMeta = voteDataSelectSchema.extend({
  createdBy: PublicUserObj,
});
export type VoteMeta = z.infer<typeof VoteMeta>;

// new properties must not be added to this object, otherwise the results hash will change
export const VoteResultsMeta = VoteMeta.omit({ isDeleted: true, isPublished: true });
export type VoteResultsMeta = z.infer<typeof VoteResultsMeta>;

export interface NormalVote extends NormalVoteRaw {
  userPublicId: UserPublicId | null;
}

// hardcoding the interface like this is necessary because the API return has strings instead of the numbers stored in the DB
export interface PersonVote {
  userId: string | null;
  userPublicId: UserPublicId | null;
  vote0: string | null;
  vote1: string | null;
  vote2: string | null;
}

// submits a normal vote with yes/no/abstain
export const NormalVoteSubmission = z.object({
  voteType: z.literal('normal'),
  vote: z.literal(voteOptions.agree).or(z.literal(voteOptions.disagree)).or(z.literal(voteOptions.abstain)),
});
export type NormalVoteSubmission = z.infer<typeof NormalVoteSubmission>;

// this is horrible. I hate this. If you can improve this, please do.
const LooseNormalVoteSubmission = NormalVoteSubmission.partial({ vote: true });
export type LooseNormalVoteSubmission = z.infer<typeof LooseNormalVoteSubmission>;

// submits a ballot for a person
export const PersonVoteSubmission = z.object({
  voteType: z.literal('person'),
  votes: z.int().positive().nullable().array().length(amountOfValidVotes),
});
export type PersonVoteSubmission = z.infer<typeof PersonVoteSubmission>;

export const VoteSubmission = z.discriminatedUnion('voteType', [NormalVoteSubmission, PersonVoteSubmission]);
export type VoteSubmission = z.infer<typeof VoteSubmission>;

// data to create a new vote on the server
export const VoteCreationRequest = voteDataInsertSchema
  .safeExtend({
    title: z.string().trim().nonempty(),
    description: z.string().trim(),
    board: z.string().trim().nonempty(),
    candidates: z.string().trim().nonempty().array(),
  })
  .omit({ createdBy: true });
export type VoteCreationRequest = z.infer<typeof VoteCreationRequest>;

const VoteObject = z.object({
  id: z.int().positive(),
  title: z.string().trim().nonempty(),
  board: z.string().trim().nonempty(),
  timestamp: z.int().positive(),
});
export type VoteObject = z.infer<typeof VoteObject>;
