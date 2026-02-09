import { VoteResultsMeta } from '#shared/types/vote';
import type { VoteMeta } from '#shared/types/vote';
import { VoteResultsResponse } from '#shared/types/results';
import type { z } from 'zod';

// using `.extend` because the zod docs advise against intersections
export const VoteResults = VoteResultsMeta.extend(VoteResultsResponse.shape);
export type VoteResults = z.infer<typeof VoteResults>;

export type VoteProps = Pick<VoteMeta, 'title' | 'description'>;
