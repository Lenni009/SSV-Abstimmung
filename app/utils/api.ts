import type { VoteCreationRequest, VoteCreationResponse, VoteSubmission } from '#shared/types/vote';
import { useToast } from 'vue-toastification';
import { errorMessages, successMessages } from '../variables/toastMessages';
import type { UserPublicId } from '#shared/types/user';
import { z } from 'zod';
import { IdNumber } from '~~/shared/types/id';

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
  try {
  const voteData = await $fetch(`/api/vote/${voteId}`);
  return { data: voteData, isEntitled: error?.value !== 'Forbidden' };

} catch {

    toast.error(errorMessages.voteLoadFailed);
  }

}

export async function getBlockStatus(voteId: number) {
  const { data } = await $fetch(`/api/block/${voteId}`);

  if (!data) {
    toast.error(errorMessages.blockStatusRequestFailed);
    return;
  }

  const { isBlocked } = data;
  return isBlocked;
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
  const { data } = await $fetch(`/api/users/${voteId}`);

  if (!data) {
    toast.error(errorMessages.participantsListLoadFailed);
    return;
  }

  return data;
}

export async function sendVote(voteId: number, data: VoteSubmission) {
  const { error } = await $fetch(`/api/vote/${voteId}`, {
    method: 'POST',
    body: data,
  });
  if (error) {
    toast.error(errorMessages.voteFailed);
  } else {
    toast.success(successMessages.voteSuccess);
  }
  return !error;
}

export async function getUserVoteData(voteId: number) {
  const { data, error } = await $fetch(`/api/uservote/${voteId}`);

  // shouldn't throw an error message if not authenticated (/watch is accessible to everyone)
  if (!data && error.value !== 'Unauthorized') {
    toast.error(errorMessages.metaFailed);
    return;
  }

  return data;
}

// x people have voted, y people have not voted
export async function getVoteNumbers(voteId: number) {
  const { data } = await $fetch(`/api/uservote/${voteId}`);

  if (!data) {
    toast.error(errorMessages.voteCountFailed);
    return;
  }

  return data;
}

export async function getVoteMeta(voteId: number) {
  const { data } = await $fetch(`/api/public/meta/${voteId}`);

  if (!data) {
    toast.error(errorMessages.voteLoadFailed);
    return;
  }

  return data;
}

export async function getVoteResults(voteId: number) {
  const { data: voteResultResponse } = await $fetch(`/api/public/result/${voteId}`);

  if (!voteResultResponse) {
    toast.error(errorMessages.resultsFailed);
    return;
  }

  return voteResultResponse;
}

export async function getNotification() {
  const { data, error } = await $fetch('/api/notification');

  if (!data && error?.value !== 'Unauthorized') {
    toast.error(errorMessages.notificationsFailed);
    return;
  }

  return data;
}

export async function getPreferredUserNames(userPublicIds: UserPublicId[]) {
  // this is a really ugly hack, but this data structure is also kinda fucked up
  // TODO: check whether this actually works in practice
  const userPublicIdParams = userPublicIds.map((item) => ['userPublicIds', item]);
  const searchParams = new URLSearchParams(userPublicIdParams);

  try {
    const response = await $fetch(`/api/public/useralias?${searchParams.toString()}`);
    const schema = z.record(z.string(), z.object({ userName: z.string(), isNameChanged: z.boolean() }).partial());
    const data = schema.parse(response);
    return data;
  } catch {
    toast.error(errorMessages.userNameMappingFailed);
  }
}

export async function toggleVoteJoin(voteId: number, newJoinStatus: boolean) {
  const { data } = await $fetch(`/api/freeze/${voteId}`, {
    method: 'PATCH',
    body: { newJoinStatus },
  });

  if (!data) {
    toast.error(errorMessages.freezeFailed);
    return;
  }

  return data;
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
