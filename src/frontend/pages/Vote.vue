<script setup lang="ts">
import { defineAsyncComponent, ref, shallowRef, watchEffect } from 'vue';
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

const componentToUse = shallowRef<VoteComponent>(); // Vue error message suggested to use shallowRef
const voteData = ref<VoteDataResponse>();
const isBlocked = ref(false);

async function assignVoteData() {
  if (!isLoggedIn.value) return;
  const voteDataResponse = await getVoteData(voteId.value);
  if (!voteDataResponse || typeof voteDataResponse !== 'object') return;
  voteData.value = voteDataResponse;
  const { isPersonVote } = voteDataResponse;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  componentToUse.value = voteComponent;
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
    assignBlockStatus();
    assignVoteData();
    try {
      await connectToVote(voteId.value);
      send(webSocketMessages.user);
    } catch (e) {
      console.error(e);
    }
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
  router.push(`/results/${voteId.value}`);
}

function broadcastSubmit() {
  send(webSocketMessages.vote);
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <main>
    <!-- TODO: Add a proper 403 page -->
    <article v-if="!isLoggedIn">
      <p>Bitte logge dich ein</p>
    </article>
    <template v-else>
      <article
        v-if="componentToUse === undefined"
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

      <article v-else-if="voteData?.isClosed">
        <p>Die Abstimmung ist schon beendet.</p>
        <RouterLink
          :to="`/results/${voteId}`"
          role="button"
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
