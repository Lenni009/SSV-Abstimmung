import { availableBoards } from '@/shared/variables/boards';

type EntitledPeople = Record<(typeof availableBoards)[number], string[]>;

export const entitledPeoplePerBoard: EntitledPeople = {
  StuRa: [],
  'FSR IM': [],
  'FSR Bau': [],
  'FSR AS': [],
  'FSR ING': [],
  'FSR DIT': [],
  'FSR WW': [],
};
