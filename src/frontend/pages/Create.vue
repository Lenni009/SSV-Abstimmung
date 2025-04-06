<script setup lang="ts">
import VoteSharing from '../components/shared/VoteSharing.vue';
import VoteStarter from '../components/create/VoteStarter.vue';
import VoteCreateErrors from '../components/create/VoteCreateErrors.vue';
import VoteUsers from '../components/create/VoteUsers.vue';
import VoteMetadata from '../components/create/VoteMetadata.vue';
import { computed, ref, watchEffect } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { getUsers, getUserVoteData, getVoteMeta } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { getWebSocketUrl } from '../helpers/websocket';
import type { VoteData } from '@/shared/types/vote';
import type { UserObj } from '@/shared/types/user';
import { useAuthState } from '../composables/useAuthState';
import { useNameMapping } from '../composables/useNameMapping';

const router = useRouter();
const { voteId } = useVoteId();
const { isLoggedIn } = useAuthState();

const isLoading = ref(true);
const notFound = ref(false);
const isCreator = ref(false);
const isJoinEnabled = ref(true);

const voteMeta = ref<VoteData>();
const connectedUsers = ref<UserObj[]>([]);
const userPublicIds = computed(() => {
  const connectedUsersPublicIds = connectedUsers.value.map(({ userPublicId }) => userPublicId);
  if (voteMeta.value) connectedUsersPublicIds.push(voteMeta.value.createdBy.userPublicId);
  return connectedUsersPublicIds;
});
const { nameMapping } = useNameMapping(userPublicIds);

const mappedConnectedUsers = computed<UserObj[]>(() =>
  connectedUsers.value
    .map(({ userPublicId, isBlocked }) => ({
      userName: nameMapping.value[userPublicId]?.userName ?? '',
      isNameChanged: nameMapping.value[userPublicId]?.isNameChanged ?? false,
      userPublicId,
      isBlocked,
    }))
    .toSorted((a, b) => a.userName.localeCompare(b.userName))
);

watchEffect(() => {
  if (!voteMeta.value) return;
  voteMeta.value.createdBy.userName = nameMapping.value[voteMeta.value.createdBy.userPublicId]?.userName ?? '';
  voteMeta.value.createdBy.isNameChanged =
    nameMapping.value[voteMeta.value.createdBy.userPublicId]?.isNameChanged ?? false;
});

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

async function updateConnectedUsers() {
  const connectedUsersResponse = await getUsers(voteId.value);
  if (connectedUsersResponse) connectedUsers.value = connectedUsersResponse;
}

const { send, open } = useWebSocket(getWebSocketUrl(voteId.value), {
  immediate: false,
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    const [voteData, voteUserData] = await Promise.all([getVoteMeta(voteId.value), getUserVoteData(voteId.value)]);
    notFound.value = !voteData;
    isCreator.value = voteUserData?.isCreator ?? false;
    isLoading.value = false;

    if (!voteData || !isCreator.value) return;
    updateConnectedUsers();
    voteMeta.value = voteData;
    isJoinEnabled.value = voteData.isJoinEnabled;
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.user) updateConnectedUsers();
  },
});

watchEffect(() => {
  if (isLoggedIn.value) open();
});

async function startVote() {
  send(webSocketMessages.start);
  router.replace(`/watch/${voteId.value}`);
}

function block(userPublicId: string) {
  const userObj = connectedUsers.value.find((item) => item.userPublicId === userPublicId);
  if (!userObj) return;
  userObj.isBlocked = !userObj.isBlocked;
  send(webSocketMessages.block);
}

function updateJoinEnabled(newIsJoinEnabled: boolean) {
  isJoinEnabled.value = newIsJoinEnabled;
}
</script>

<template>
  <VoteCreateErrors
    v-if="isLoading || !isCreator || notFound || !isLoggedIn || !voteMeta"
    :is-creator
    :is-loading
    :not-found
    :vote-meta
  />

  <main v-else>
    <VoteStarter
      v-bind="voteMeta"
      :connected-users="mappedConnectedUsers"
      :is-join-enabled
      @start="startVote"
    />

    <div class="main-content">
      <div class="col-left">
        <VoteMetadata v-bind="voteMeta" />

        <VoteUsers
          :connected-users="mappedConnectedUsers"
          :is-join-enabled="voteMeta.isJoinEnabled"
          @block="block"
          @freeze="updateJoinEnabled"
        />
      </div>

      <VoteSharing
        :url="voteUrl"
        title="An Abstimmung teilnehmen"
        title-tag="h3"
      />
    </div>
  </main>
</template>

<style scoped>
.main-content {
  display: flex;
  flex-wrap: wrap;
  gap: 0 1rem;

  & > * {
    flex: 1;
    min-width: 300px;
  }

  .col-left {
    display: flex;
    flex-direction: column;
  }
}
</style>
