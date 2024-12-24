import type {
  UserBlockStatusResponse,
  UserObj,
  VoteCreationRequest,
  VoteCreationResponse,
  VoteDataResponse,
  VoteResultsResponse,
  VoteSubmission,
} from '@/shared/types/contracts';
import { defineAsyncComponent } from 'vue';
import { useToast } from 'vue-toastification';

export const buildApiPath = (path: string) => `${import.meta.env.VITE_API_HTTP_URL}${path}`;

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<VoteCreationResponse | void> {
  const voteRequest = await fetch(buildApiPath('/create'), {
    method: 'POST',
    body: JSON.stringify(voteData),
    credentials: 'include', // TODO: review whether this is necessary after proper auth has been implemented
  });

  if (voteRequest.statusText !== 'OK') toast.error('Abstimmung konnte nicht erstellt werden');

  const voteIdResponse: unknown = await voteRequest.json();

  if (
    voteIdResponse &&
    typeof voteIdResponse === 'object' &&
    'voteId' in voteIdResponse &&
    typeof voteIdResponse.voteId === 'number'
  ) {
    const { voteId } = voteIdResponse;
    return { voteId };
  } else {
    toast.error('Etwas ist schiefgelaufen');
  }
}

// TODO: split this into two functions, one for data fetching, the other for getting the component
export async function getVoteData(voteId: string) {
  const voteDataRaw = await fetch(buildApiPath(`/vote/${voteId}`));

  if (voteDataRaw.statusText !== 'OK') toast.error('Abstimmung konnte nicht geladen werden');

  const voteData: VoteDataResponse = await voteDataRaw.json();
  const { isPersonVote } = voteData;

  const componentToUse = defineAsyncComponent(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );

  return {
    voteData,
    componentToUse,
  };
}

export async function getBlockStatus(voteId: string) {
  const isBlockedRaw = await fetch(buildApiPath(`/block/${voteId}`), {
    credentials: 'include',
  });

  if (isBlockedRaw.statusText !== 'OK') toast.error('Block-Status konnte nicht abgefragt werden');

  const { isBlocked }: UserBlockStatusResponse = await isBlockedRaw.json();
  return isBlocked;
}

export async function requestBlockStatusUpdate(voteId: string, userId: string, blockStatus: boolean) {
  const newBlockStatusResponse = await fetch(buildApiPath(`/block/${voteId}`), {
    method: 'PATCH',
    body: JSON.stringify({ userId, blockStatus }),
    credentials: 'include',
  });

  if (newBlockStatusResponse.statusText !== 'OK') toast.error('Block-Status Update fehlgeschlagen');

  const { isBlocked }: { isBlocked: boolean } = await newBlockStatusResponse.json();
  return isBlocked;
}

export async function connectToVote(voteId: string) {
  const connectResponse = await fetch(buildApiPath(`/checkin/${voteId}`), {
    method: 'POST',
    credentials: 'include',
  });
  if (connectResponse.statusText !== 'OK') toast.error('Verbindung zum Server fehlgeschlagen');
}

export async function disconnectFromVote(voteId: string) {
  // no error handling needed, since it has no impact on the UX
  await fetch(buildApiPath(`/checkout/${voteId}`), {
    method: 'PATCH',
    credentials: 'include',
  });
}

export async function getUsers(voteId: string) {
  const connectedUsersResponse = await fetch(buildApiPath(`/users/${voteId}`));
  if (connectedUsersResponse.statusText !== 'OK') toast.error('Teilnehmerliste konnte nicht geladen werden');
  const connectedUsers: UserObj[] = await connectedUsersResponse.json();
  return connectedUsers;
}

export async function sendVote(voteId: string, data: VoteSubmission) {
  const voteResponse = await fetch(buildApiPath(`/vote/${voteId}`), {
    method: 'POST',
    body: JSON.stringify(data),
    credentials: 'include',
  });
  if (voteResponse.statusText !== 'OK') toast.error('Stimmabgabe fehlgeschlagen');
}

export async function requestUserVoteData(voteId: string) {
  const userVoteStatusResponse = await fetch(buildApiPath(`/uservote/${voteId}`), {
    credentials: 'include',
  });
  if (userVoteStatusResponse.statusText !== 'OK') toast.error('Metadaten konnten nicht geladen werden');
  const userVoteData: { hasVoted: boolean; isCreator: boolean } = await userVoteStatusResponse.json();
  return userVoteData;
}

// x people have voted, y people have not voted
export async function requestVoteNumbers(voteId: string) {
  const userVoteNumbersResponse = await fetch(buildApiPath(`/uservotes/${voteId}`));
  if (userVoteNumbersResponse.statusText !== 'OK') toast.error('Stimmzahlen konnten nicht geladen werden');
  const userVoteNumbers: { voted: number; notVoted: number } = await userVoteNumbersResponse.json();
  return userVoteNumbers;
}

export async function getVoteResults(voteId: string) {
  const voteResultResponse = await fetch(buildApiPath(`/result/${voteId}`));
  if (voteResultResponse.statusText !== 'OK') toast.error('Ergebnisse konnten nicht geladen werden');
  const voteResults: VoteResultsResponse = await voteResultResponse.json();
  return voteResults;
}
