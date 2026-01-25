import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { voteData } from '@@/server/db/schema';

export const voteDataSelectSchema = createSelectSchema(voteData);
export const voteDataInsertSchema = createInsertSchema(voteData);
