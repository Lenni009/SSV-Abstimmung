import { Candidate } from './candidate';
import { z } from 'zod';

const VoteProps = z.object({
  title: z.string().nonempty(),
  description: z.string(),
  candidates: Candidate.array(),
});

export type VoteProps = z.infer<typeof VoteProps>;
