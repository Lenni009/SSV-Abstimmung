import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { voteCandidates, votes } from '@@/server/db/schema';

export const votesSelectSchema = createSelectSchema(votes);
export const votesInsertSchema = createInsertSchema(votes);

export const voteCandidatesSelectSchema = createSelectSchema(voteCandidates);
