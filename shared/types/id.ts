import { z } from 'zod';

export const IdNumber = z.number().int().positive();
export const Id = z.object({ id: IdNumber });
