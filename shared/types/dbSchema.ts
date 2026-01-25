import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { normalVotes, personVotes, voteData } from '@@/server/db/schema';

export const voteDataSelectSchema = createSelectSchema(voteData);

export const normalVotesInsertSchema = createInsertSchema(normalVotes);
export const personVotesInsertSchema = createInsertSchema(personVotes);
