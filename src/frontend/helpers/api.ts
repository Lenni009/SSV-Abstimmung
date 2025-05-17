import type { VoteCreationRequest, VoteCreationResponse, VoteSubmission } from '@/shared/types/vote';
import { useToast } from 'vue-toastification';
import { errorMessages, successMessages } from '../variables/toastMessages';
import { treaty } from '@elysiajs/eden';
import type { App } from '@/api/main';
import { useJwt } from '../composables/useJwt';
import type { UserPublicId } from '@/shared/types/user';

const { api: client } = treaty<App>(window.location.origin, {
  headers() {
    const { accessToken } = useJwt();
    if (!accessToken.value) return;
    return {
      authorization: `Bearer ${accessToken.value}`,
    };
  },
});
export { client };

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<VoteCreationResponse | void> {
  const { data: voteIdResponse } = await client.create.post(voteData);

  if (!voteIdResponse) {
    toast.error(errorMessages.voteCreationFailed);
    return;
  }

  const { voteId } = voteIdResponse;
  return { voteId };
}

export async function getVoteData(voteId: number) {
  const { data: voteData, error } = await client.vote({ id: voteId }).get();

  if (!voteData && error.value !== 'Forbidden') {
    toast.error(errorMessages.voteLoadFailed);
    return;
  }

  return { data: voteData, isEntitled: error?.value !== 'Forbidden' };
}

export async function getBlockStatus(voteId: number) {
  const { data } = await client.block({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.blockStatusRequestFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function blockUser(voteId: number, userPublicId: UserPublicId, newBlockStatus: boolean) {
  const { data } = await client.block({ id: voteId }).patch({ userPublicId, newBlockStatus });

  if (!data) {
    toast.error(errorMessages.blockFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function connectToVote(voteId: number) {
  const { error } = await client.checkin({ id: voteId }).post(undefined);
  if (error) toast.error(errorMessages.serverConnectionFailed);
}

export async function getUsers(voteId: number) {
  const { data } = await client.users({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.participantsListLoadFailed);
    return;
  }

  return data;
}

export async function sendVote(voteId: number, data: VoteSubmission) {
  const { error } = await client.vote({ id: voteId }).post(data);
  if (error) {
    toast.error(errorMessages.voteFailed);
  } else {
    toast.success(successMessages.voteSuccess);
  }
  return !error;
}

export async function getUserVoteData(voteId: number) {
  const { data, error } = await client.uservote({ id: voteId }).get();

  // shouldn't throw an error message if not authenticated (/watch is accessible to everyone)
  if (!data && error.value !== 'Unauthorized') {
    toast.error(errorMessages.metaFailed);
    return;
  }

  return data;
}

// x people have voted, y people have not voted
export async function getVoteNumbers(voteId: number) {
  const { data } = await client.uservotes({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.voteCountFailed);
    return;
  }

  return data;
}

export async function getVoteMeta(voteId: number) {
  const { data } = await client.meta({ id: voteId }).get();

  if (!data) {
    toast.error(errorMessages.voteLoadFailed);
    return;
  }

  return data;
}

export async function getVoteResults(voteId: number) {
  const { data: voteResultResponse } = await client.result({ id: voteId }).get();

  if (!voteResultResponse) {
    toast.error(errorMessages.resultsFailed);
    return;
  }

  return voteResultResponse;
}

export async function getNotification() {
  const { data, error } = await client.notification.get();

  if (!data && error?.value !== 'Unauthorized') {
    toast.error(errorMessages.notificationsFailed);
    return;
  }

  return data;
}

export async function getPreferredUserNames(userPublicIds: UserPublicId[]) {
  const { data } = await client.useralias.get({ query: { userPublicIds } });

  if (!data) {
    toast.error(errorMessages.userNameMappingFailed);
    return;
  }

  return data;
}

export async function toggleVoteJoin(voteId: number, newJoinStatus: boolean) {
  const { data } = await client.freeze({ id: voteId }).patch({ newJoinStatus });

  if (!data) {
    toast.error(errorMessages.freezeFailed);
    return;
  }

  return data;
}

export async function changeUserName(newName: string) {
  const { data } = await client.username.patch({ newName });

  if (!data) {
    toast.error(errorMessages.nameUpdateFailed);
    return;
  }

  return data;
}

export async function ignoreVote(voteId: number) {
  await client.ignore({ id: voteId }).post();
}
