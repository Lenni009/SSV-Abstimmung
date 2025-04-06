import { transformObj } from '@/shared/helpers/objectMutation';
import type { NameChangeStatusOverride } from '@/shared/types/user';

// key/value pairs for userId (hash, base64 encoded) and timestamp at which the change was approved.
// the userId is already stored as base64 in the DB, but should be encoded again as base64 here.
// so if my hash is "abc" in the DB, here it should be "YWJj" (`btoa("abc")`)
// this is to prevent bot scraping of user or internal db data
const nameOverridesEncoded: Readonly<NameChangeStatusOverride> = {};

// this is the generated, readable output for use in the app. The base64 conversions from the original object are reversed here.
export const nameOverrides: Readonly<NameChangeStatusOverride> = transformObj<number>(nameOverridesEncoded, (entries) =>
  entries.map(([id, timestamp]) => [atob(id), timestamp])
);
