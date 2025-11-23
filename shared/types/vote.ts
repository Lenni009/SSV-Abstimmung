import type { normalVotes, personVotes, voteData } from '@@/server/db/schema';
import { voteOptions } from '#shared/variables/voteOptions';
import { z } from 'zod';
import { amountOfValidVotes } from '../variables/vote';
import type { PublicUserObj, UserPublicId } from './user';
import { Candidate } from './candidate';

type NormalVoteRaw = Omit<typeof normalVotes.$inferSelect, 'id' | 'voteId'>;
type VoteDataRaw = Omit<typeof voteData.$inferSelect, 'createdBy' | 'isDeleted'>;

export interface VoteData extends VoteDataRaw {
  createdBy: PublicUserObj;
}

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

// data that is needed for voting
export const VoteDataResponse = z.object({
  title: z.string().trim().nonempty(),
  description: z.string().trim(),
  isPersonVote: z.boolean(),
  candidates: Candidate.array(),
  hasStarted: z.boolean(),
  isClosed: z.boolean(),
});
export type VoteDataResponse = z.infer<typeof VoteDataResponse>;

export const VoteObject = z.object({
  id: z.int().positive(),
  title: z.string().trim().nonempty(),
  board: z.string().trim().nonempty(),
  timestamp: z.int().positive(),
});
export type VoteObject = z.infer<typeof VoteObject>;
