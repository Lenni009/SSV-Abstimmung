import { voteCandidatesSelectSchema } from '#shared/types/dbSchema';
import { z } from 'zod';

const Candidate = voteCandidatesSelectSchema
  .pick({ id: true, candidate: true })
  .safeExtend({
    id: z.int().positive(),
    candidate: z.string().nonempty(),
  })
  .transform(({ id, candidate }) => ({ id, name: candidate }));

export type Candidate = z.infer<typeof Candidate>;
