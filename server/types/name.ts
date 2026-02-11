import type { users } from '../db/schema';

type NameDataRaw = typeof users.$inferSelect;
export type NameData = Pick<NameDataRaw, 'userName' | 'customName' | 'changedAt'>;
