<script setup lang="ts">
import VoteSharing from '../components/VoteSharing.vue';
import { computed, onMounted, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { buildApiPath, getUsers, getVoteData, requestBlockStatusUpdate } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import type { UserObj } from '@/shared/types/contracts';
import { getWebSocketUrl } from '../helpers/websocket';

const router = useRouter();
const { voteId } = useVoteId();

const voteTitle = ref('');

const connectedUsers = ref<UserObj[]>([]);

async function updateConnectedUsers() {
  const connectedUsersResponse = await getUsers(voteId.value);
  connectedUsers.value = connectedUsersResponse;
}

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
  },
  onConnected: updateConnectedUsers,
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.user) updateConnectedUsers();
  },
});

onMounted(async () => {
  const { voteData } = await getVoteData(voteId.value);
  voteTitle.value = voteData.title;
});

const validUsers = computed(() => connectedUsers.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => connectedUsers.value.filter((item) => item.isBlocked));

// optimistic rendering
const changeBlockStatus = async (user: UserObj) => {
  const blockRequestAnswer = requestBlockStatusUpdate(voteId.value, user.userId, !user.isBlocked);
  user.isBlocked = !user.isBlocked;
  const isStatusChangeSuccessful = (await blockRequestAnswer) === 'OK';
  if (isStatusChangeSuccessful) {
    send('block');
  } else {
    user.isBlocked = !user.isBlocked;
  }
};

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

async function startVote() {
  await fetch(buildApiPath(`/start/${voteId.value}`), {
    method: 'PATCH',
    credentials: 'include',
  });
  send('start');
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <main>
    <article class="page-header">
      <h2>{{ voteTitle }}</h2>
      <button @click="startVote">Start</button>
    </article>

    <div class="main-content">
      <div class="user-sections">
        <article>
          <h3>Aktiv</h3>
          <div class="user-list">
            <div
              v-for="user in validUsers"
              :key="user.userId"
              class="user-item"
            >
              <span> {{ user.userId }}</span>
              <button
                class="outline block-button"
                @click="changeBlockStatus(user)"
              >
                ✖
              </button>
            </div>
          </div>
        </article>

        <article>
          <h3>Blockiert</h3>
          <div class="user-list">
            <div
              v-for="user in blockedUsers"
              :key="user.userId"
              class="user-item"
            >
              <span>{{ user.userId }}</span>
              <button
                class="outline"
                @click="changeBlockStatus(user)"
              >
                Entblocken
              </button>
            </div>
          </div>
        </article>
      </div>

      <VoteSharing
        :url="voteUrl"
        :vote-id
        title="An Abstimmung teilnehmen"
        title-tag="h3"
      />
    </div>
  </main>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  h2 {
    margin: 0;
  }
}

.main-content {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  article {
    margin-block-end: 0;
  }

  .user-sections {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex: 1;
  }

  .user-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    .user-item {
      display: flex;
      gap: 1rem;
      align-items: center;

      .block-button {
        aspect-ratio: 1;
        display: inline-flex;
        place-items: center;
        font-family: sans-serif;
        color: red;
      }
    }
  }
}
</style>
