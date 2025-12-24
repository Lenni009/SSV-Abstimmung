import { z } from 'zod';

export const UserEntitlementStatusResponse = z.object({ isEntitled: z.boolean() });
export type UserEntitlementStatusResponse = z.infer<typeof UserEntitlementStatusResponse>;
