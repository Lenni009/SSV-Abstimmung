import type { normalVotes, personVotes, voteData } from '@@/server/db/schema';
import { voteOptions } from '#shared/variables/voteOptions';
import { z } from 'zod';
import { amountOfValidVotes } from '../variables/vote';
import type { PublicUserObj, UserPublicId } from './user';

type NormalVoteRaw = Omit<typeof normalVotes.$inferSelect, 'id' | 'voteId'>;
type PersonVoteRaw = Omit<typeof personVotes.$inferSelect, 'id' | 'voteId'>;
type VoteDataRaw = Omit<typeof voteData.$inferSelect, 'id' | 'createdBy'>;

export interface VoteData extends VoteDataRaw {
  createdBy: PublicUserObj;
}

export interface NormalVote extends NormalVoteRaw {
  userPublicId: UserPublicId | null;
}

export interface PersonVote extends PersonVoteRaw {
  userPublicId: UserPublicId | null;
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
  votes: z.string().trim().nonempty().nullable().array().length(amountOfValidVotes),
});
export type PersonVoteSubmission = z.infer<typeof PersonVoteSubmission>;

export const VoteSubmission = z.union([NormalVoteSubmission, PersonVoteSubmission]);
export type VoteSubmission = z.infer<typeof VoteSubmission>;

export const VoteResponse = z.object({
  hasVoted: z.boolean(),
});
export type VoteResponse = z.infer<typeof VoteResponse>;

// data to create a new vote on the server
export const VoteCreationRequest = z.object({
  title: z.string().trim().nonempty(),
  description: z.string().trim(),
  board: z.string().trim().nonempty(),
  isSecret: z.boolean(),
  isPersonVote: z.boolean(),
  candidates: z.string().trim().nonempty().array(),
});
export type VoteCreationRequest = z.infer<typeof VoteCreationRequest>;

export const VoteCreationResponse = z.object({ voteId: z.number().int().positive() });
export type VoteCreationResponse = z.infer<typeof VoteCreationResponse>;

// data that is needed for voting
export const VoteDataResponse = z.object({
  title: z.string().trim().nonempty(),
  description: z.string().trim(),
  isPersonVote: z.boolean(),
  candidates: z.string().trim().nonempty().array(),
  hasStarted: z.boolean(),
  isClosed: z.boolean(),
});
export type VoteDataResponse = z.infer<typeof VoteDataResponse>;

export const VoteObject = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().nonempty(),
  board: z.string().trim().nonempty(),
  timestamp: z.number().int().positive(),
});
export type VoteObject = z.infer<typeof VoteObject>;
