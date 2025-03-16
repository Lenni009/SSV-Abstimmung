<script setup lang="ts">
import VoteSharing from '../components/VoteSharing.vue';
import { computed, onMounted, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { client, getUsers, getBlockStatusUpdate, getVoteMeta } from '../helpers/api';
import { useWebSocket, useCloned } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import type { UserObj } from '@/shared/types/user';
import { getWebSocketUrl } from '../helpers/websocket';
import { useToast } from 'vue-toastification';
import { vAutoAnimate } from '@formkit/auto-animate';
import { autoAnimateOptions } from '../variables/animate';
import BlockButton from '../components/BlockButton.vue';
import { errorMessages } from '../variables/toastMessages';
import { useAuthState } from '../composables/useAuthState';
import ErrorUnauthorized from './ErrorUnauthorized.vue';
import ErrorForbidden from './ErrorForbidden.vue';
import ErrorNotFound from './ErrorNotFound.vue';
import AddButton from '../components/AddButton.vue';
import LoginButton from '../components/LoginButton.vue';
import { overrideName } from '../helpers/nameOverride';
import { useNameMapping } from '../composables/useNameMapping';

const router = useRouter();
const toast = useToast();
const { voteId } = useVoteId();
const { isLoggedIn } = useAuthState();

const isLoading = ref(true);

const hasStarted = ref(false);
const isClosed = ref(false);

const voteTitle = ref('');

const notFound = ref(false);

const connectedUsers = ref<UserObj[]>([]);
const userPublicIds = computed(() => connectedUsers.value.map(({ userPublicId }) => userPublicId));
const { nameMapping } = useNameMapping(userPublicIds);

const mappedConnectedUsers = computed(() =>
  connectedUsers.value.map(({ userPublicId, userName, isBlocked }) => ({
    userName: overrideName(userPublicId, nameMapping.value) ?? userName,
    userPublicId,
    isBlocked,
  }))
);

const { cloned } = useCloned(mappedConnectedUsers);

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
  hasStarted.value = voteData.hasStarted;
  isClosed.value = voteData.isClosed;
  voteTitle.value = voteData.title;
});

const validUsers = computed(() => cloned.value.filter((item) => !item.isBlocked));
const blockedUsers = computed(() => cloned.value.filter((item) => item.isBlocked));

const changeBlockStatus = (user: UserObj, newStatus?: boolean) => (user.isBlocked = newStatus ?? !user.isBlocked);

// optimistic rendering for better UX
const requestBlockStatusChange = async (user: UserObj) => {
  const oldBlockStatus = user.isBlocked; // temporary tracking variable
  try {
    const newBlockStatus = getBlockStatusUpdate(voteId.value, user.userPublicId, !user.isBlocked);
    changeBlockStatus(user);
    const isBlocked = await newBlockStatus; // variable to store the actual state on the server
    changeBlockStatus(user, Boolean(isBlocked));
    if (isBlocked === !oldBlockStatus) {
      send(webSocketMessages.block); // if client and server agree on the correct state, broadcast the change
    } else {
      toast.error(errorMessages.blockFailed); // if they don't agree, notify the user about the mismatch
    }
  } catch (e) {
    changeBlockStatus(user, oldBlockStatus); // if there's an error somewhere in between, revert to the old state
    console.error(e);
  }
};

const voteUrl = computed(() => `${window.location.origin}/vote/${voteId.value}`);

async function startVote() {
  isLoading.value = true;
  const { data } = await client.start({ id: voteId.value }).patch();

  if (!data) {
    toast.error(errorMessages.onlyCreatorCanStart);
    isLoading.value = false;
    return;
  }

  send(webSocketMessages.start);
  router.replace(`/watch/${voteId.value}`);
}
</script>

<template>
  <ErrorNotFound v-if="notFound" />

  <ErrorUnauthorized v-else-if="!isLoggedIn">
    <p>Bitte logge dich ein.</p>

    <template #links>
      <LoginButton />
      <RouterLink
        role="button"
        to="/"
        >Zurück zur Hauptseite</RouterLink
      >
    </template>
  </ErrorUnauthorized>

  <ErrorForbidden v-else-if="isClosed">
    <p>Die Abstimmung ist schon vorbei.</p>

    <template #links>
      <RouterLink
        :to="`/results/${voteId}`"
        role="button"
        replace
        >Ergebnisse ansehen</RouterLink
      >
    </template>
  </ErrorForbidden>

  <ErrorForbidden v-else-if="hasStarted">
    <p>Die Abstimmung hat bereits angefangen.</p>

    <template #links>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        replace
        >Zuschauen</RouterLink
      >
    </template>
  </ErrorForbidden>

  <main v-else>
    <article class="page-header">
      <h2 class="m-0">{{ voteTitle }}</h2>
      <button
        :aria-busy="isLoading"
        :disabled="isLoading"
        @click="startVote"
      >
        Start
      </button>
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
              :key="user.userPublicId"
              class="user-item"
            >
              <BlockButton
                title="Blockieren"
                @click="requestBlockStatusChange(user)"
              />
              <span> {{ user.userName }}</span>
            </div>
          </div>
        </article>

        <article>
          <h3>Blockiert</h3>
          <div
            v-auto-animate="autoAnimateOptions"
            class="user-list"
          >
            <div
              v-for="user in blockedUsers"
              :key="user.userPublicId"
              class="user-item"
            >
              <AddButton
                title="Entblocken"
                @click="requestBlockStatusChange(user)"
              />
              <span>{{ user.userName }}</span>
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
  gap: 1rem;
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
      align-items: baseline;
      gap: 1rem;
    }
  }
}
</style>
