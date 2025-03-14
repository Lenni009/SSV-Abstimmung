<script setup lang="ts">
import { computed, defineAsyncComponent, ref, watchEffect } from 'vue';
import { connectToVote, getBlockStatus, getUserVoteData, getVoteData } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import type { VoteDataResponse } from '@/shared/types/vote';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { useRouter } from 'vue-router';
import { getWebSocketUrl } from '../helpers/websocket';
import { useAuthState } from '../composables/useAuthState';
import PersonVote from '../components/PersonVote.vue';
import NormalVote from '../components/NormalVote.vue';
import ErrorUnauthorized from './ErrorUnauthorized.vue';
import ErrorForbidden from './ErrorForbidden.vue';
import ErrorNotFound from './ErrorNotFound.vue';
import LoginButton from '../components/LoginButton.vue';

type VoteComponent = typeof PersonVote | typeof NormalVote;

const router = useRouter();
const { voteId } = useVoteId();
const notFound = ref(false);

const { isLoggedIn } = useAuthState();

const isLoading = ref(true);

const voteData = ref<VoteDataResponse>();
const isBlocked = ref(false);
const hasVoted = ref(false);

const componentToUse = computed(() => {
  if (!voteData.value) return;
  const { isPersonVote } = voteData.value;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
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
  if (!voteDataResponse) return;
  voteData.value = voteDataResponse;
}

async function assignBlockStatus() {
  if (!isLoggedIn.value) return;
  const blockStatus = await getBlockStatus(voteId.value);
  if (blockStatus !== undefined) isBlocked.value = blockStatus;
}

const { send, open } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoConnect: false,
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
  },
  onConnected: async () => {
    isLoading.value = true;
    await Promise.all([assignVoteData(), connectToVote(voteId.value)]);
    await assignBlockStatus();
    send(webSocketMessages.user);
    isLoading.value = false;
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start) assignVoteData();
    if (data === webSocketMessages.block) assignBlockStatus();
    if (data === webSocketMessages.end) goToResults();
  },
});

watchEffect(() => {
  if (isLoggedIn.value) open();
});

watchEffect(() => {
  if (hasVoted.value) router.replace(`/watch/${voteId.value}`);
});

function goToResults() {
  router.replace(`/results/${voteId.value}`);
}

function broadcastSubmit() {
  send(webSocketMessages.vote);
  hasVoted.value = true;
}
</script>

<template>
  <ErrorNotFound v-if="notFound" />

  <!-- vote already closed -->
  <ErrorForbidden v-else-if="voteData?.isClosed">
    <article>
      <p>Die Abstimmung ist schon beendet.</p>
      <RouterLink
        :to="`/results/${voteId}`"
        role="button"
        replace
        >Ergebnisse ansehen</RouterLink
      >
    </article>
  </ErrorForbidden>

  <!-- not logged in -->
  <ErrorUnauthorized v-else-if="!isLoggedIn">
    <article>
      <p>Bitte logge dich ein, um abzustimmen.</p>

      <LoginButton />

      <p>Alternativ kannst du zuschauen:</p>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        replace
        >Zuschauen</RouterLink
      >
    </article>
  </ErrorUnauthorized>

  <main v-else>
    <article
      v-if="isLoading"
      aria-busy="true"
    ></article>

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
