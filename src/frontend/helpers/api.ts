import {
  VoteDataResponse,
  type VoteCreationRequest,
  type VoteCreationResponse,
  type VoteSubmission,
} from '@/shared/types/vote';
import { type VoteResultsResponse } from '@/shared/types/results';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';
import { z } from 'zod';
import { UserObj } from '@/shared/types/user';

export const buildApiPath = (path: string) => `${import.meta.env.VITE_API_HTTP_URL}${path}`;

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<VoteCreationResponse | void> {
  const voteRequest = await fetch(buildApiPath('/create'), {
    method: 'POST',
    body: JSON.stringify(voteData),
    credentials: 'include', // TODO: review whether this is necessary after proper auth has been implemented
  });

  if (voteRequest.statusText !== 'OK') toast.error(errorMessages.voteCreationFailed);

  const voteIdResponse: unknown = await voteRequest.json();

  if (
    !voteIdResponse ||
    typeof voteIdResponse !== 'object' ||
    !('voteId' in voteIdResponse) ||
    typeof voteIdResponse.voteId !== 'number'
  ) {
    toast.error(errorMessages.typeError);
    return;
  }

  const { voteId } = voteIdResponse;
  return { voteId };
}

export async function getVoteData(voteId: string) {
  const voteDataRaw = await fetch(buildApiPath(`/vote/${voteId}`));

  if (voteDataRaw.statusText !== 'OK') toast.error(errorMessages.voteLoadFailed);

  const voteData: unknown = await voteDataRaw.json();

  const { success, data } = VoteDataResponse.safeParse(voteData);

  if (!success) {
    toast.error(errorMessages.typeError);
    return;
  }

  return data;
}

export async function getBlockStatus(voteId: string) {
  const isBlockedRaw = await fetch(buildApiPath(`/block/${voteId}`), {
    credentials: 'include',
  });

  if (isBlockedRaw.statusText !== 'OK') toast.error(errorMessages.blockStatusRequestFailed);

  const isBlockedResponse: unknown = await isBlockedRaw.json();

  const responseStructure = z.object({ isBlocked: z.boolean() });
  const { success, data } = responseStructure.safeParse(isBlockedResponse);

  if (!success) {
    toast.error(errorMessages.typeError);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function requestBlockStatusUpdate(voteId: string, userId: string, blockStatus: boolean) {
  const newBlockStatusResponse = await fetch(buildApiPath(`/block/${voteId}`), {
    method: 'PATCH',
    body: JSON.stringify({ userId, blockStatus }),
    credentials: 'include',
  });

  if (newBlockStatusResponse.statusText !== 'OK') toast.error(errorMessages.blockFailed);

  const newBlockStatus: unknown = await newBlockStatusResponse.json();

  const newBlockStatusStructure = z.object({ isBlocked: z.boolean() });
  const { success, data } = newBlockStatusStructure.safeParse(newBlockStatus);

  if (!success) {
    toast.error(errorMessages.typeError);
    return;
  }
  const { isBlocked } = data;
  return isBlocked;
}

export async function connectToVote(voteId: string) {
  const connectResponse = await fetch(buildApiPath(`/checkin/${voteId}`), {
    method: 'POST',
    credentials: 'include',
  });
  if (connectResponse.statusText !== 'OK') toast.error(errorMessages.serverConnectionFailed);
}

export async function getUsers(voteId: string) {
  const connectedUsersResponse = await fetch(buildApiPath(`/users/${voteId}`));
  if (connectedUsersResponse.statusText !== 'OK') toast.error(errorMessages.participantsListLoadFailed);
  const connectedUsers: unknown = await connectedUsersResponse.json();

  const connectedUsersStructure = UserObj.array();
  const { success, data } = connectedUsersStructure.safeParse(connectedUsers);

  if (!success) {
    toast.error(errorMessages.typeError);
    return;
  }

  return data;
}

export async function sendVote(voteId: string, data: VoteSubmission) {
  const voteResponse = await fetch(buildApiPath(`/vote/${voteId}`), {
    method: 'POST',
    body: JSON.stringify(data),
    credentials: 'include',
  });
  if (voteResponse.statusText !== 'OK') toast.error(errorMessages.voteFailed);
}

export async function requestUserVoteData(voteId: string) {
  const userVoteStatusResponse = await fetch(buildApiPath(`/uservote/${voteId}`), {
    credentials: 'include',
  });
  if (userVoteStatusResponse.statusText !== 'OK') toast.error(errorMessages.metaFailed);
  const userVoteData: unknown = await userVoteStatusResponse.json();

  const userVoteDataObject = z.object({
    hasVoted: z.boolean(),
    isCreator: z.boolean(),
  });

  const { data, success } = userVoteDataObject.safeParse(userVoteData);

  if (!success) {
    toast.error(errorMessages.typeError);
    return;
  }

  return data;
}

// x people have voted, y people have not voted
export async function requestVoteNumbers(voteId: string) {
  const userVoteNumbersResponse = await fetch(buildApiPath(`/uservotes/${voteId}`));
  if (userVoteNumbersResponse.statusText !== 'OK') toast.error(errorMessages.voteCountFailed);
  const userVoteNumbers: { voted: number; notVoted: number } = await userVoteNumbersResponse.json();
  return userVoteNumbers;
}

export async function getVoteResults(voteId: string) {
  const voteResultResponse = await fetch(buildApiPath(`/result/${voteId}`));
  if (voteResultResponse.statusText !== 'OK') toast.error(errorMessages.resultsFailed);
  const voteResults: VoteResultsResponse = await voteResultResponse.json();
  return voteResults;
}
