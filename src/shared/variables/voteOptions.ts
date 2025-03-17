import { transformObj } from '../helpers/objectMutation';

export const voteOptions = {
  agree: 'Ja',
  disagree: 'Nein',
  abstain: 'Enthaltung',
} as const;

export const invertedVoteOptions: Readonly<Record<string, string>> = transformObj<string>(voteOptions, (entries) =>
  entries.map(([key, value]) => [value, key])
);
