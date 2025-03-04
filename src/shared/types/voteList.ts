import { z } from 'zod';

export const QueryObject = z.object({
  offset: z.number().int().nonnegative(),
  searchText: z.string(),
  board: z.string(),
  date: z.number().int().positive().or(z.literal('')),
  myVotes: z.string(),  // it would throw runtime errors when using boolean
});
export type QueryObject = z.infer<typeof QueryObject>;
