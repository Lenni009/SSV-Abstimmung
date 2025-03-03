import { z } from 'zod';

export const Id = z.object({ id: z.number().int().positive() });
