<script setup lang="ts">
import { connectToVote, getBlockStatus, getUserVoteData, getVoteData } from '@/utils/api';
import { useVoteId } from '@/composables/useVoteId';
import type { VoteDataResponse } from '#shared/types/vote';
import { webSocketMessages } from '#shared/variables/websocket';
import { getWebSocketUrl } from '@/utils/websocket';
import PersonVote from '@/components/vote/PersonVote.vue';
import NormalVote from '@/components/vote/NormalVote.vue';

definePageMeta({
  middleware: ['auth-protected', 'voter-protected'],
});

type VoteComponent = typeof PersonVote | typeof NormalVote;

const { voteId } = useVoteId();

const { data: voteData, isEntitled, refresh: refreshVoteMeta } = await getVoteData(voteId.value);
const { data: blockStatus, refresh: refreshBlockStatus } = await getBlockStatus(voteId.value);
const isBlocked = computed(() => blockStatus.value?.isBlocked ?? false);

const componentToUse = computed(() => {
  if (!voteData.value) return;
  const { isPersonVote } = voteData.value;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../../components/vote/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  return voteComponent;
});

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    await connectToVote(voteId.value);
    refreshBlockStatus();
    send(webSocketMessages.user);
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) refreshVoteMeta();
    if (data === webSocketMessages.block) refreshBlockStatus();
  },
});

watchEffect(async () => {
  if (voteData.value?.isClosed) {
    await goToResults();
  } else if (voteData.value?.hasStarted && !isEntitled.value) {
    await goToWatch();
  }
});

async function goToWatch() {
  await navigateTo(`/watch/${voteId.value}`, { replace: true });
}

async function goToResults() {
  await navigateTo(`/results/${voteId.value}`, { replace: true });
}

async function broadcastSubmit() {
  send(webSocketMessages.vote);
  await goToWatch();
}
</script>

<template>
  <main>
    <article v-if="isBlocked">
      <p class="text-bold">Du wurdest aus der Abstimmung entfernt.</p>
      <p>Du kannst an dieser Abstimmung nicht mehr teilnehmen, allerdings kannst du noch zuschauen.</p>
      <p>Dies betrifft nur diese Abstimmung, du kannst immer noch an anderen Abstimmungen teilnehmen.</p>
      <NuxtLink
        :to="`/watch/${voteId}`"
        role="button"
        >Zuschauen</NuxtLink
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
