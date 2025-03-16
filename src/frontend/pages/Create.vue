<script setup lang="ts">
import VoteSharing from '../components/shared/VoteSharing.vue';
import VoteStarter from '../components/create/VoteStarter.vue';
import VoteCreateErrors from '../components/create/VoteCreateErrors.vue';
import VoteUsers from '../components/create/VoteUsers.vue';
import VoteMetadata from '../components/create/VoteMetadata.vue';
import { computed, ref, watchEffect } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { getUsers, getVoteMeta } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { getWebSocketUrl } from '../helpers/websocket';
import type { VoteData } from '@/shared/types/vote';
import type { UserObj } from '@/shared/types/user';
import { useAuthState } from '../composables/useAuthState';

const router = useRouter();
const { voteId } = useVoteId();
const { isLoggedIn } = useAuthState();

const isLoading = ref(true);
const notFound = ref(false);

const voteMeta = ref<VoteData>();
const connectedUsers = ref<UserObj[]>([]);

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
    const [voteData] = await Promise.all([getVoteMeta(voteId.value), updateConnectedUsers()]);
    notFound.value = !voteData;
    isLoading.value = false;
    if (!voteData) return;
    voteMeta.value = voteData;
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

const block = () => send(webSocketMessages.block);
</script>

<template>
  <VoteCreateErrors
    v-if="isLoading || notFound || !isLoggedIn || !voteMeta"
    :is-loading
    :not-found
    :vote-meta
  />

  <main v-else>
    <VoteStarter
      v-bind="voteMeta"
      @start="startVote"
    />

    <div class="main-content">
      <div class="col-left">
        <VoteMetadata v-bind="voteMeta" />

        <VoteUsers
          :connected-users
          :is-join-enabled="voteMeta.isJoinEnabled"
          @block="block"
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
