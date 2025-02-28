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
import { useToast } from 'vue-toastification';
import { vAutoAnimate } from '@formkit/auto-animate';
import { autoAnimateOptions } from '../variables/animate';

const router = useRouter();
const toast = useToast();
const { voteId } = useVoteId();

const voteTitle = ref('');

const connectedUsers = ref<UserObj[]>([]);

async function updateConnectedUsers() {
  try {
    const connectedUsersResponse = await getUsers(voteId.value);
    connectedUsers.value = connectedUsersResponse;
  } catch (e) {
    console.error(e);
  }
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
  try {
    const { voteData } = await getVoteData(voteId.value);
    voteTitle.value = voteData.title;
  } catch (e) {
    console.error(e);
  }
});

const validUsers = computed(() => connectedUsers.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => connectedUsers.value.filter((item) => item.isBlocked));

const changeBlockStatus = (user: UserObj, newStatus?: boolean) => (user.isBlocked = newStatus ?? !user.isBlocked);

// optimistic rendering for better UX
const requestBlockStatusChange = async (user: UserObj) => {
  const oldBlockStatus = user.isBlocked; // temporary tracking variable
  try {
    const newBlockStatus = requestBlockStatusUpdate(voteId.value, user.userId, !user.isBlocked);
    changeBlockStatus(user);
    const isBlocked = await newBlockStatus; // variable to store the actual state on the server
    changeBlockStatus(user, Boolean(isBlocked));
    if (isBlocked === !oldBlockStatus) {
      send(webSocketMessages.block); // if client and server agree on the correct state, broadcast the change
    } else {
      toast.error('Block-Status Update fehlgeschlagen'); // if they don't agree, notify the user about the mismatch
    }
  } catch (e) {
    changeBlockStatus(user, oldBlockStatus); // if there's an error somewhere in between, revert to the old state
    console.error(e);
  }
};

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

async function startVote() {
  const startResponse = await fetch(buildApiPath(`/start/${voteId.value}`), {
    method: 'PATCH',
    credentials: 'include',
  });

  switch (startResponse.statusText) {
    case 'OK':
      send(webSocketMessages.start);
      router.push(`/watch/${voteId.value}`);
      break;

    case 'Unauthorized':
    case 'Forbidden':
      toast.error('Nur die erstellende Person kann die Abstimmung starten');
      break;

    default:
      toast.error('Abstimmung konnte nicht gestartet werden');
  }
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
          <div
            v-auto-animate="autoAnimateOptions"
            class="user-list"
          >
            <div
              v-for="user in validUsers"
              :key="user.userId"
              class="user-item"
            >
              <span> {{ user.userId }}</span>
              <button
                class="outline block-button"
                @click="requestBlockStatusChange(user)"
              >
                ✖
              </button>
            </div>
          </div>
        </article>

        <article>
          <h3>Blockiert</h3>
          <div
            class="user-list"
            v-auto-animate="autoAnimateOptions"
          >
            <div
              v-for="user in blockedUsers"
              :key="user.userId"
              class="user-item"
            >
              <span>{{ user.userId }}</span>
              <button
                class="outline"
                @click="requestBlockStatusChange(user)"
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
