import { z } from 'zod';

export const QueryObject = z.object({
  offset: z.number().int().nonnegative(),
  searchText: z.string(),
  board: z.string(),
  date: z.number().int().positive().or(z.literal('')),
  myVotes: z.literal(true).or(z.literal('')),
});
export type QueryObject = z.infer<typeof QueryObject>;
