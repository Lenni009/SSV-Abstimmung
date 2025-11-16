import { z } from 'zod';

export const IdNumber = z.coerce.number().int().positive();
export const Id = z.object({ id: IdNumber });
export type Id = z.infer<typeof Id>;
