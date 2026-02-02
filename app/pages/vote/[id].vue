<script setup lang="ts">
import { connectToVote, getEntitlementStatus, getCandidates, getVoteMeta } from '@/utils/api';
import { useVoteId } from '@/composables/useVoteId';
import { webSocketMessages } from '#shared/variables/websocket';
import { getWebSocketUrl } from '@/utils/websocket';
import type PersonVote from '@/components/vote/PersonVote.vue';
import type NormalVote from '@/components/vote/NormalVote.vue';
import type { VoteProps } from '~/types/voteProps';
import LoadingPanel from '~/components/shared/LoadingPanel.vue';

definePageMeta({
  middleware: ['auth-protected', 'goto-watch-after-vote', 'goto-results-after-end', 'only-entitled-users'],
});

type VoteComponent = typeof PersonVote | typeof NormalVote;

const { voteId } = useVoteId();
const isLoading = ref(true);

const { data: voteMeta, refresh: refreshMeta } = await getVoteMeta(voteId.value);
const { data: candidates, refresh: refreshCandidates } = await getCandidates(voteId.value, { immediate: false });
const { data: entitlementStatus, refresh: refreshEntitlementStatus } = await getEntitlementStatus(voteId.value, {
  immediate: false,
});
const isEntitled = computed(() => entitlementStatus.value?.isEntitled ?? true);

async function updateEntitlementStatus() {
  await refreshEntitlementStatus();
  isLoading.value = false;
}

watchEffect(() => {
  // request is blocked before vote start, so we have to wait until the vote has started
  if (!candidates.value && voteMeta.value?.hasStarted && voteMeta.value.isPersonVote) refreshCandidates();
});

const componentToUse = computed(() => {
  if (!voteMeta.value) return;
  const { isPersonVote } = voteMeta.value;
  const voteComponent = defineAsyncComponent<VoteComponent>(
    () => import(`../../components/vote/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`),
  );
  return voteComponent;
});

const voteComponentProps = computed<VoteProps>(() => ({
  title: voteMeta.value?.title ?? '',
  description: voteMeta.value?.description ?? '',
  candidates: candidates.value ?? [],
}));

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    await refreshMeta(); // refresh vote metadata (hasStarted, isClosed) in case someone disconnects before the vote is started
    if (voteMeta.value?.hasStarted) {
      updateEntitlementStatus();
      return;
    }
    // this is only relevant and dynamic before the vote has started
    await connectToVote(voteId.value); // connecting to the vote here instead of in `onMounted` so we can be sure the DB record is created and the entitlement set (this api call will throw an error if called after vote has started)
    updateEntitlementStatus();
    send(webSocketMessages.user);
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) refreshMeta();
    if (data === webSocketMessages.block) refreshEntitlementStatus();
  },
});

watchEffect(async () => {
  if (!voteMeta.value?.isClosed) return;
  await goToResults();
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
    <LoadingPanel v-if="isLoading" />

    <article v-else-if="!isEntitled">
      <p class="text-bold">Du wurdest aus der Abstimmung entfernt.</p>
      <p>Du kannst an dieser Abstimmung nicht mehr teilnehmen, allerdings kannst du noch zuschauen.</p>
      <p>Dies betrifft nur diese Abstimmung, du kannst immer noch an anderen Abstimmungen teilnehmen.</p>
      <NuxtLink
        :to="`/watch/${voteId}`"
        role="button"
        >Zuschauen</NuxtLink
      >
    </article>

    <article v-else-if="!voteMeta?.hasStarted">
      <p>Die Abstimmung startet bald.</p>
      <p>Bitte verlasse nicht die Seite.</p>
    </article>

    <component
      v-else
      v-bind="voteComponentProps"
      :is="componentToUse"
      @submit="broadcastSubmit"
    />
  </main>
</template>
