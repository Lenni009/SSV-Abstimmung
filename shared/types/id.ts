import { z } from 'zod';

const IdNumber = z.coerce.number().int().positive();
export const Id = z.object({ id: IdNumber });
export type Id = z.infer<typeof Id>;
