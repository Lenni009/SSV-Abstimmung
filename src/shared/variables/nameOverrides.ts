import { transformObj } from '@/shared/helpers/objectMutation';

// key/value pairs for userId (hash) and preferred username, both base64 encoded.
// the userId is already stored as base64 in the DB, but should be encoded again as base64 here.
// so if my hash is "abc" in the DB, here it should be "YWJj" (`btoa("abc")`)
// this is to prevent bot scraping of user or internal db data
const nameOverridesEncoded: Readonly<Record<string, string>> = {};

// this is the generated, readable output for use in the app. The base64 conversions from the original object are reversed here.
export const nameOverrides: Readonly<Record<string, string>> = transformObj<string>(nameOverridesEncoded, (entries) =>
  entries.map(([id, name]) => [atob(id), atob(name)])
);
