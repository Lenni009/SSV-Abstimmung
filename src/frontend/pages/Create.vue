<script setup lang="ts">
import VoteSharing from '../components/VoteSharing.vue';
import { computed, onMounted, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { getUsers, getVoteMeta } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { getWebSocketUrl } from '../helpers/websocket';
import VoteStarter from '../components/VoteStarter.vue';
import type { VoteData } from '@/shared/types/vote';
import VoteCreateErrors from '../components/VoteCreateErrors.vue';
import VoteUsers from '../components/VoteUsers.vue';
import type { UserObj } from '@/shared/types/user';
import VoteMetadata from '../components/VoteMetadata.vue';

const router = useRouter();
const { voteId } = useVoteId();

const isLoading = ref(true);
const notFound = ref(false);

const voteMeta = ref<VoteData>();
const connectedUsers = ref<UserObj[]>([]);

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

async function updateConnectedUsers() {
  const connectedUsersResponse = await getUsers(voteId.value);
  if (connectedUsersResponse) connectedUsers.value = connectedUsersResponse;
}

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: updateConnectedUsers,
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.user) updateConnectedUsers();
  },
});

onMounted(async () => {
  const voteData = await getVoteMeta(voteId.value);
  notFound.value = !voteData;
  isLoading.value = false;
  if (!voteData) return;
  voteMeta.value = voteData;
});

async function startVote() {
  send(webSocketMessages.start);
  router.replace(`/watch/${voteId.value}`);
}

const block = () => send(webSocketMessages.block);
</script>

<template>
  <VoteCreateErrors
    v-if="isLoading || notFound || !voteMeta"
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
      <VoteMetadata v-bind="voteMeta" />

      <VoteUsers
        :connected-users
        @block="block"
      />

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
  gap: 1rem;
}
</style>
