import type { ValueOf } from '@/shared/types/utility';

export const voteOptions = {
  agree: 'Ja',
  disagree: 'Nein',
  abstain: 'Enthaltung',
} as const;

// TODO: it would be better if a function did this and not a human
export const invertedVoteOptions: Record<ValueOf<typeof voteOptions>, keyof typeof voteOptions> = {
  Ja: 'agree',
  Nein: 'disagree',
  Enthaltung: 'abstain',
} as const;
