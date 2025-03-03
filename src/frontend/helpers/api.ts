import type { VoteCreationRequest, VoteCreationResponse, VoteSubmission } from '@/shared/types/vote';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';
import { treaty } from '@elysiajs/eden';
import type { App } from '@/api/main';

const { api: client } = treaty<App>(import.meta.env.VITE_API_HTTP_URL);
export { client };

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<VoteCreationResponse | void> {
  const { data: voteIdResponse } = await client.create.post(voteData, {
    headers: { credentials: 'include' }, // TODO: review whether this is necessary after proper auth has been implemented
  });

  if (!voteIdResponse) {
    toast.error(errorMessages.voteCreationFailed);
    return;
  }

  const { voteId } = voteIdResponse;
  return { voteId };
}

export async function getVoteData(voteId: string) {
  const { data: voteData } = await client.vote({ id: voteId }).get();

  if (!voteData) {
    toast.error(errorMessages.voteLoadFailed);
    return;
  }

  return voteData;
}

export async function getBlockStatus(voteId: string) {
  const { data } = await client.block({ id: voteId }).get({ headers: { credentials: 'include' } });

  if (!data) {
    toast.error(errorMessages.blockStatusRequestFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function requestBlockStatusUpdate(voteId: string, userId: string, blockStatus: boolean) {
  const { data } = await client
    .block({ id: voteId })
    .patch({ userId, blockStatus }, { headers: { credentials: 'include' } });

  if (!data) {
    toast.error(errorMessages.blockFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function connectToVote(voteId: string) {
  const { error } = await client.checkin({ id: voteId }).post(undefined, { headers: { credentials: 'include' } });
  if (error) toast.error(errorMessages.serverConnectionFailed);
}

export async function getUsers(voteId: string) {
  const { data } = await client.users({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.participantsListLoadFailed);
    return;
  }

  return data;
}

export async function sendVote(voteId: string, data: VoteSubmission) {
  const { error } = await client.vote({ id: voteId }).post(data, { headers: { credentials: 'include' } });
  if (error) toast.error(errorMessages.voteFailed);
}

export async function requestUserVoteData(voteId: string) {
  const { data } = await client.uservote({ id: voteId }).get({ headers: { credentials: 'include' } });

  if (!data) {
    toast.error(errorMessages.metaFailed);
    return;
  }

  return data;
}

// x people have voted, y people have not voted
export async function requestVoteNumbers(voteId: string) {
  const { data } = await client.uservotes({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.voteCountFailed);
    return;
  }

  return data;
}

export async function getVoteResults(voteId: string) {
  const { data: voteResultResponse } = await client.result({ id: voteId }).get();

  if (!voteResultResponse) {
    toast.error(errorMessages.resultsFailed);
    return;
  }

  return voteResultResponse;
}
