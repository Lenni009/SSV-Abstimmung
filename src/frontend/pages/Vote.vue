<script setup lang="ts">
import { computed, defineAsyncComponent, ref, shallowRef, watchEffect } from 'vue';
import { connectToVote, getBlockStatus, getVoteData } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import type { VoteDataResponse } from '@/shared/types/vote';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '../../shared/variables/websocket';
import { useRouter } from 'vue-router';
import { getWebSocketUrl } from '../helpers/websocket';
import { useAuthState } from '../composables/useAuthState';
import PersonVote from '../components/PersonVote.vue';
import NormalVote from '../components/NormalVote.vue';

type VoteComponent = typeof PersonVote | typeof NormalVote;

const router = useRouter();
const { voteId } = useVoteId();

const { isLoggedIn } = useAuthState();

const isLoading = ref(true);

const voteData = ref<VoteDataResponse>();
const isBlocked = ref(false);

const componentToUse = computed(() => {
  if (!voteData.value) return;
  const { isPersonVote } = voteData.value;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  return voteComponent;
});

async function assignVoteData() {
  if (!isLoggedIn.value) return;
  const voteDataResponse = await getVoteData(voteId.value);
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

function goToResults() {
  router.replace(`/results/${voteId.value}`);
}

function broadcastSubmit() {
  send(webSocketMessages.vote);
  router.replace(`/watch/${voteId.value}`);
}
</script>

<template>
  <main>
    <!-- TODO: Add a proper 403 page -->
    <article v-if="!isLoggedIn">
      <p>Bitte logge dich ein um abzustimmen.</p>

      <p>Alternativ kannst du zuschauen:</p>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        >Zuschauen</RouterLink
      >
    </article>

    <template v-else>
      <article
        v-if="isLoading"
        :aria-busy="isLoading"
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

      <!-- TODO: Add component if user is logged in, vote has started, but user was not there when vote was created (isEntitled === false) -->

      <article v-else-if="!voteData?.hasStarted">
        <p>Die Abstimmung startet bald.</p>
      </article>

      <article v-else-if="voteData?.isClosed">
        <p>Die Abstimmung ist schon beendet.</p>
        <RouterLink
          :to="`/results/${voteId}`"
          role="button"
          replace
          >Ergebnisse ansehen</RouterLink
        >
      </article>

      <component
        v-else
        v-bind="voteData"
        :is="componentToUse"
        @submit="broadcastSubmit"
      />
    </template>
  </main>
</template>
