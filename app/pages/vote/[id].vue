<script setup lang="ts">
import { connectToVote, getBlockStatus, getVoteData, getVoteMeta } from '@/utils/api';
import { useVoteId } from '@/composables/useVoteId';
import { webSocketMessages } from '#shared/variables/websocket';
import { getWebSocketUrl } from '@/utils/websocket';
import PersonVote from '@/components/vote/PersonVote.vue';
import NormalVote from '@/components/vote/NormalVote.vue';

definePageMeta({
  middleware: [
    'auth-protected',
    'check-existence',
    'goto-watch-after-vote',
    'goto-results-after-end',
    'only-entitled-users',
  ],
});

type VoteComponent = typeof PersonVote | typeof NormalVote;

const { voteId } = useVoteId();

/*
You may ask yourself: what the fuck is this doing here?!
You're absolutely right asking this.
The fucking middleware doesn't use the proper data if this isn't fetched in the component.
Probably some caching issue, or something regarding useFetch running on the server.
Anyway, we have it here. Doesn't do anything on initial site render I guess, but we can trigger it manually later.
*/
const { refresh: refreshMeta } = await getVoteMeta(voteId.value);

const { data: voteData, refresh: refreshVoteData } = await getVoteData(voteId.value);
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

// kinda ugly, but couldn't find a better solution for detecting that we're sending the socket from the /vote route
const { send } = useWebSocket(`${getWebSocketUrl(voteId.value)}?vote`, {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    await refreshVoteData(); // refresh vote data (hasStarted, isClosed) in case someone disconnects before the vote is started
    if (voteData.value?.hasStarted) return; // this is only relevant and dynamic before the vote has started
    await connectToVote(voteId.value);
    refreshBlockStatus();
    send(webSocketMessages.user);
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) refreshVoteData();
    if (data === webSocketMessages.block) refreshBlockStatus();
  },
});

watchEffect(async () => {
  if (!voteData.value?.isClosed) return;

  // this is seriously the most bullshit I have ever seen.
  // I have to manually call this API endpoint in the component before the navigation, because otherwise the middleware doesn't properly re-fetch it.
  await refreshMeta();
  await goToResults();
});

async function goToWatch() {
  await navigateTo(`/watch/${voteId.value}`, { replace: true });
}

async function goToResults() {
  await navigateTo(`/await-results/${voteId.value}`, { replace: true });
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
      <p>Bitte verlasse nicht die Seite.</p>
    </article>

    <component
      v-else
      v-bind="voteData"
      :is="componentToUse"
      @submit="broadcastSubmit"
    />
  </main>
</template>
