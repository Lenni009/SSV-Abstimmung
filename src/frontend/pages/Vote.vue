<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watch, watchEffect } from 'vue';
import { connectToVote, getBlockStatus, getUserVoteData, getVoteData } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import type { VoteDataResponse } from '@/shared/types/vote';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { useRouter } from 'vue-router';
import { buildSocketAuthMessage, getWebSocketUrl } from '../helpers/websocket';
import { useAuthState } from '../composables/useAuthState';
import PersonVote from '../components/vote/PersonVote.vue';
import NormalVote from '../components/vote/NormalVote.vue';
import LoginButton from '../components/shared/LoginButton.vue';
import LoadingPanel from '../components/shared/LoadingPanel.vue';
import ErrorUnauthorizedType from './ErrorUnauthorized.vue';
import ErrorNotFoundType from './ErrorNotFound.vue';
import ErrorForbiddenType from './ErrorForbidden.vue';
import { useJwt } from '../composables/useJwt';

type VoteComponent = typeof PersonVote | typeof NormalVote;

const router = useRouter();
const { voteId } = useVoteId();
const notFound = ref(false);

const { isLoggedIn } = useAuthState();
const { accessToken } = useJwt();

const isLoading = ref(true);

const voteData = ref<VoteDataResponse>();
const isBlocked = ref(false);
const hasVoted = ref(false);
const isEntitled = ref(false);

const componentToUse = computed(() => {
  if (!voteData.value) return;
  const { isPersonVote } = voteData.value;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../components/vote/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  return voteComponent;
});

async function assignVoteData() {
  const [voteDataResponse, userVoteData] = await Promise.all([
    getVoteData(voteId.value),
    getUserVoteData(voteId.value),
  ]);
  hasVoted.value ||= userVoteData?.hasVoted ?? false;
  notFound.value = !voteDataResponse;

  if (!voteDataResponse) return; // 404
  isEntitled.value = voteDataResponse.isEntitled; //403 handling

  if (!voteDataResponse.data) return;
  voteData.value = voteDataResponse.data;
}

async function assignBlockStatus() {
  if (!isLoggedIn.value) return;
  const blockStatus = await getBlockStatus(voteId.value);
  if (blockStatus !== undefined) isBlocked.value = blockStatus;
}

const { send, open } = useWebSocket(getWebSocketUrl(voteId.value), {
  immediate: false,
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    isLoading.value = true;
    send(buildSocketAuthMessage(accessToken.value));
    await Promise.all([assignVoteData(), connectToVote(voteId.value)]);
    await assignBlockStatus();
    send(webSocketMessages.user);
    isLoading.value = false;
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) assignVoteData();
    if (data === webSocketMessages.block) assignBlockStatus();
  },
});

// using watch instead of watchEffect here to avoid a bug where the watcher would trigger again on page close
watch(
  isLoggedIn,
  (newVal) => {
    if (newVal) open();
  },
  { immediate: true }
);

watchEffect(() => {
  if (hasVoted.value) goToWatch();
});

watchEffect(() => {
  if (voteData.value?.isClosed) goToResults();
});

function goToWatch() {
  router.replace(`/watch/${voteId.value}`);
}

function goToResults() {
  router.replace(`/results/${voteId.value}`);
}

function broadcastSubmit() {
  send(webSocketMessages.vote);
  hasVoted.value = true;
}

const ErrorNotFound = defineAsyncComponent<typeof ErrorNotFoundType>({
  loader: () => import('./ErrorNotFound.vue'),
  loadingComponent: LoadingPanel,
});

const ErrorUnauthorized = defineAsyncComponent<typeof ErrorUnauthorizedType>({
  loader: () => import('./ErrorUnauthorized.vue'),
  loadingComponent: LoadingPanel,
});

const ErrorForbidden = defineAsyncComponent<typeof ErrorForbiddenType>({
  loader: () => import('./ErrorForbidden.vue'),
  loadingComponent: LoadingPanel,
});
</script>

<template>
  <ErrorNotFound v-if="notFound" />

  <!-- not logged in -->
  <ErrorUnauthorized v-else-if="!isLoggedIn">
    <p>Bitte logge dich ein, um abzustimmen. Alternativ kannst du zuschauen.</p>

    <template #links>
      <LoginButton />
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        replace
        >Zuschauen</RouterLink
      >
    </template>
  </ErrorUnauthorized>

  <!-- vote has started AND not entitled to vote -->
  <ErrorForbidden v-else-if="!isEntitled">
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
    <LoadingPanel v-if="isLoading" />

    <article v-else-if="isBlocked">
      <p class="text-bold">Du wurdest aus der Abstimmung entfernt.</p>
      <p>Du kannst an dieser Abstimmung nicht mehr teilnehmen, allerdings kannst du noch zuschauen.</p>
      <p>Dies betrifft nur diese Abstimmung, du kannst immer noch an anderen Abstimmungen teilnehmen.</p>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        >Zuschauen</RouterLink
      >
    </article>

    <article v-else-if="!voteData?.hasStarted">
      <p>Die Abstimmung startet bald.</p>
    </article>

    <component
      v-else
      v-bind="voteData"
      :is="componentToUse"
      @submit="broadcastSubmit"
    />
  </main>
</template>
