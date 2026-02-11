import type { availableBoards } from '#shared/variables/boards';
import { transformObj } from '#shared/utils/objectMutation';

type EntitledPeople = Record<(typeof availableBoards)[number], string[]>;

// Boards and their vote entitled people in the form of base64 encoded email hashes
// The hashes in the DB are already base64 encoded, but they should be encoded again to not expose any DB-internal data to any scrapers
const entitledPeoplePerBoardEncoded: EntitledPeople = {
  StuRa: [],
  'FSR IM': [],
  'FSR Bau': [],
  'FSR AS': [],
  'FSR ING': [],
  'FSR DIT': [],
  'FSR WW': [],
};

export const entitledPeoplePerBoard: Readonly<Record<string, string[]>> = transformObj<string[]>(
  entitledPeoplePerBoardEncoded,
  (entries) => entries.map(([board, ids]) => [board, ids.map(atob)]),
);
