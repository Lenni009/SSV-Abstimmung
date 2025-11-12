import type { VoteCreationRequest, VoteCreationResponse, VoteSubmission, VoteDataResponse } from '#shared/types/vote';
import { useToast } from 'vue-toastification';
import { errorMessages, successMessages } from '../variables/toastMessages';
import type { UserPublicId } from '#shared/types/user';
import { z } from 'zod';
import { IdNumber } from '#shared/types/id';
import type { UserObj } from '#shared/types/user';

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<VoteCreationResponse | void> {
  try {
    const voteIdResponse = await $fetch('/api/create', {
      method: 'POST',
      body: voteData,
    });

    const schema = z.object({ voteId: IdNumber });
    const { voteId } = schema.parse(voteIdResponse);

    return { voteId };
  } catch {
    toast.error(errorMessages.voteCreationFailed);
  }
}

export async function getVoteData(voteId: number) {
  const { data, error, refresh } = await useFetch<VoteDataResponse>(`/api/vote/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.voteLoadFailed);
  }

  return { data, isEntitled: ref(error?.value?.message !== 'Forbidden'), refresh };
}

export async function getBlockStatus(voteId: number) {
  const { data, refresh } = await useFetch(`/api/block/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.blockStatusRequestFailed);
  }

  return { data, refresh };
}

export async function blockUser(voteId: number, userPublicId: UserPublicId, newBlockStatus: boolean) {
  const { data } = await $fetch(`/api/block/${voteId}`, {
    method: 'PATCH',
    body: { userPublicId, newBlockStatus },
  });

  if (!data) {
    toast.error(errorMessages.blockFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
}

export async function connectToVote(voteId: number) {
  const { error } = await $fetch(`/api/checkin/${voteId}`, {
    method: 'POST',
  });
  if (error) toast.error(errorMessages.serverConnectionFailed);
}

export async function getUsers(voteId: number) {
  const { data, refresh } = await useFetch<UserObj[]>(`/api/users/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.participantsListLoadFailed);
  }

  return { data, refresh };
}

export async function sendVote(voteId: number, data: VoteSubmission) {
  let result = true;
  try {
    await $fetch(`/api/vote/${voteId}`, {
      method: 'POST',
      body: data,
    });
    toast.success(successMessages.voteSuccess);
  } catch {
    result = false;
    toast.error(errorMessages.voteFailed);
  } finally {
    return result;
  }
}

export async function getUserVoteData(voteId: number) {
  const { data } = await useFetch(`/api/uservote/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.metaFailed);
    return;
  }
  return data;
}

// x people have voted, y people have not voted
export async function getVoteNumbers(voteId: number) {
  const { data, refresh } = await useFetch(`/api/public/uservotes/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.voteCountFailed);
  }

  return { data, refresh };
}

export async function getVoteMeta(voteId: number) {
  const { data, refresh } = await useFetch<VoteData>(`/api/public/meta/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.voteLoadFailed);
  }

  return { data, refresh };
}

export async function getVoteResults(voteId: number) {
  const { data: voteResultResponse } = await useFetch(`/api/public/result/${voteId}`);

  if (!voteResultResponse.value) {
    toast.error(errorMessages.resultsFailed);
    return;
  }
  return voteResultResponse;
}

export async function getNotification() {
  try {
    const data = await $fetch('/api/notification');
    return data;
  } catch {
    toast.error(errorMessages.notificationsFailed);
  }
}

export async function getPreferredUserNames(userPublicIds: UserPublicId[]) {
  try {
    const response = await $fetch('/api/public/useralias', { query: { userPublicIds } });
    const schema = z.record(z.string(), z.object({ userName: z.string(), isNameChanged: z.boolean() }).partial());
    const data = schema.parse(response);
    return data;
  } catch {
    toast.error(errorMessages.userNameMappingFailed);
  }
}

export async function toggleVoteJoin(voteId: number, newJoinStatus: boolean) {
  try {
    const data = await $fetch(`/api/freeze/${voteId}`, {
      method: 'PATCH',
      body: { newJoinStatus },
    });
    return data;
  } catch {
    toast.error(errorMessages.freezeFailed);
  }
}

export async function changeUserName(newName: string) {
  try {
    const data = await $fetch('/api/username', {
      method: 'PATCH',
      body: { newName },
    });
    return data;
  } catch {
    toast.error(errorMessages.nameUpdateFailed);
  }
}

export async function ignoreVote(voteId: number) {
  await $fetch(`/api/ignore/${voteId}`, {
    method: 'POST',
  });
}
