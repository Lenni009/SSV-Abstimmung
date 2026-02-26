import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { votes } from '@@/server/db/schema';

export const votesSelectSchema = createSelectSchema(votes);
export const votesInsertSchema = createInsertSchema(votes);
