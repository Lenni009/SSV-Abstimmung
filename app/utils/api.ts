import type { VoteCreationRequest, VoteSubmission } from '#shared/types/vote';
import { useToast } from 'vue-toastification';
import { errorMessages, successMessages } from '../variables/toastMessages';
import type { UserPublicId, UserObj } from '#shared/types/user';
import { z } from 'zod';
import { Id } from '#shared/types/id';
import type { VoteMeta } from '~/types/voteMeta';

interface FetchConfig {
  immediate?: boolean;
  showToast?: boolean;
}

type FetchConfigWithImmediate = Pick<FetchConfig, 'immediate'>;
type FetchConfigWithToast = Pick<FetchConfig, 'showToast'>;

const toast = useToast();

export async function createVote(voteData: VoteCreationRequest): Promise<Id | void> {
  try {
    const voteIdResponse = await $fetch('/api/create', {
      method: 'POST',
      body: voteData,
    });

    const { id: voteId } = Id.parse(voteIdResponse);
    return { id: voteId };
  } catch {
    toast.error(errorMessages.voteCreationFailed);
  }
}

export async function getCandidates(voteId: number, { immediate = true }: FetchConfigWithImmediate = {}) {
  const { data, status, refresh } = await useFetch(`/api/candidates/${voteId}`, { immediate });

  if (!data.value && status.value === 'error') {
    toast.error(errorMessages.candidatesLoadFailed);
  }

  return { data, refresh };
}

export async function getEntitlementStatus(voteId: number, { immediate = true }: FetchConfigWithImmediate = {}) {
  const { data, status, refresh } = await useFetch(`/api/entitlement/${voteId}`, { immediate });

  if (!data.value && status.value === 'error') {
    toast.error(errorMessages.entitlementStatusRequestFailed);
  }

  return { data, refresh };
}

export async function updateEntitlementStatus(
  voteId: number,
  userPublicId: UserPublicId,
  newEntitlementStatus: boolean,
) {
  try {
    const data = await $fetch(`/api/entitlement/${voteId}`, {
      method: 'PATCH',
      body: { userPublicId, newEntitlementStatus },
    });

    const { isEntitled } = data;
    return isEntitled;
  } catch {
    toast.error(errorMessages.entitlementFailed);
  }
}

export async function connectToVote(voteId: number) {
  try {
    await $fetch(`/api/checkin/${voteId}`, {
      method: 'POST',
    });
  } catch {
    toast.error(errorMessages.serverConnectionFailed);
  }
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
  }
  return result;
}

export async function getUserVoteData(voteId: number, { immediate = true }: FetchConfigWithImmediate = {}) {
  const { data, refresh, status } = await useFetch(`/api/uservote/${voteId}`, { immediate });

  if (!data.value && status.value === 'error') {
    toast.error(errorMessages.metaFailed);
  }
  return { data, refresh };
}

// x people have voted, y people have not voted
export async function getVoteNumbers(voteId: number, { immediate = true }: FetchConfigWithImmediate = {}) {
  const { data, refresh, status } = await useFetch(`/api/public/uservotes/${voteId}`, { immediate });

  if (!data.value && status.value === 'error') {
    toast.error(errorMessages.voteCountFailed);
  }

  return { data, refresh };
}

export async function getVoteMeta(voteId: number, { showToast = true }: FetchConfigWithToast = {}) {
  const { data, refresh } = await useFetch<VoteMeta>(`/api/public/meta/${voteId}`);

  if (!data.value && showToast) {
    toast.error(errorMessages.metaFailed);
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
  try {
    await $fetch(`/api/ignore/${voteId}`, {
      method: 'POST',
    });
  } catch {
    toast.error(errorMessages.actionFailed);
  }
}

export async function markVoteAsDeleted(voteId: number) {
  let result = true;
  try {
    await $fetch(`/api/delete/${voteId}`, {
      method: 'PATCH',
    });
    toast.success(successMessages.deleteSuccess);
  } catch {
    result = false;
    toast.error(errorMessages.deleteFailed);
  }
  return result;
}

export async function publishVote(voteId: number) {
  let result = true;
  try {
    await $fetch(`/api/publish/${voteId}`, {
      method: 'PATCH',
    });
    toast.success(successMessages.publishSuccess);
  } catch {
    result = false;
    toast.error(errorMessages.publishFailed);
  }
  return result;
}

export async function getPublishedStatus(voteId: number) {
  const { data, refresh } = await useFetch(`/api/public/publish/${voteId}`);

  if (!data.value) {
    toast.error(errorMessages.metaFailed);
  }

  return { data, refresh };
}
