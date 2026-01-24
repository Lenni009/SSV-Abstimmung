import { createSelectSchema } from 'drizzle-zod';
import {
  ignoredVotes,
  normalVotes,
  personVotes,
  users,
  userVotes,
  voteCandidates,
  voteData,
} from '@@/server/db/schema';

export const voteDataSelectSchema = createSelectSchema(voteData);
export const userVotesSelectSchema = createSelectSchema(userVotes);
export const usersSelectSchema = createSelectSchema(users);
export const voteCandidatesSelectSchema = createSelectSchema(voteCandidates);
export const normalVotesSelectSchema = createSelectSchema(normalVotes);
export const personVotesSelectSchema = createSelectSchema(personVotes);
export const ignoredVotesSelectSchema = createSelectSchema(ignoredVotes);
