<script setup lang="ts">
import VoteSharing from '../components/VoteSharing.vue';
import { computed, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { buildApiPath } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { heartBeatMessage } from '../variables/websocket';

const router = useRouter();
const { voteId } = useVoteId();

const voteTitle = ref('Ist Gras grün?');

const { send } = useWebSocket(`${import.meta.env.VITE_API_WS_URL}/ws/${voteId.value}`, {
  autoReconnect: true,
  heartbeat: {
    message: heartBeatMessage,
  },
  // TODO: here come the notifications about new people
  // onMessage: (_ws, { data }) => {
  //   if (data === 'start') assignVoteData();
  //   if (data === 'block') assignBlockStatus();
  // },
});

// onMounted(async () => {
// TODO: get vote title from server
// })

interface UserObject {
  userName: string;
  userId: string;
  isBlocked: boolean;
}

// this is just dummy data
// TODO: get this data from the backend
const users = ref<UserObject[]>([
  {
    userId: 'user1',
    userName: 'User1',
    isBlocked: false,
  },
  {
    userId: 'user2',
    userName: 'User2',
    isBlocked: false,
  },
  {
    userId: 'user3',
    userName: 'User3',
    isBlocked: false,
  },
  {
    userId: 'user4',
    userName: 'User4',
    isBlocked: true,
  },
]);

const validUsers = computed(() => users.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => users.value.filter((item) => item.isBlocked));

// TODO: use API to block people
const blockUser = (user: UserObject) => (user.isBlocked = true);
const unblockUser = (user: UserObject) => (user.isBlocked = false);

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

function startVote() {
  fetch(buildApiPath(`/start/${voteId.value}`), {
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
              <span> {{ user.userName }}</span>
              <button
                class="outline block-button"
                @click="blockUser(user)"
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
              <span>{{ user.userName }}</span>
              <button
                class="outline"
                @click="unblockUser(user)"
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
