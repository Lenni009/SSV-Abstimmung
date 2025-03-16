import { availableBoards } from '@/shared/variables/boards';

type EntitledPeople = Record<(typeof availableBoards)[number], string[]>;

const entitledPeoplePerBoardEncoded: Readonly<Record<string, string[]>> = {
  StuRa: [],
  'FSR IM': [],
  'FSR Bau': [],
  'FSR AS': [],
  'FSR ING': [],
  'FSR DIT': [],
  'FSR WW': [],
} satisfies EntitledPeople;

export const entitledPeoplePerBoard: Readonly<Record<string, string[]>> = Object.fromEntries(
  Object.entries(entitledPeoplePerBoardEncoded).map(([board, ids]) => [board, ids.map(atob)])
);
