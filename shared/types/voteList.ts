import { z } from 'zod';

export const QueryObject = z.object({
  offset: z.coerce.number().int().nonnegative(),
  searchText: z.string(),
  board: z.string().trim(),
  date: z.coerce.number().int().positive().or(z.literal('')),
  myVotes: z.coerce.boolean(),
});
export type QueryObject = z.infer<typeof QueryObject>;
