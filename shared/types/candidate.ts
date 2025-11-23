import { z } from 'zod';

export const Candidate = z.object({
  id: z.int().positive(),
  name: z.string().nonempty(),
});

export type Candidate = z.infer<typeof Candidate>;
