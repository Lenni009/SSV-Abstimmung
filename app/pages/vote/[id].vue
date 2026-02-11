<script setup lang="ts">
import { connectToVote, getEntitlementStatus, getVoteMeta } from '@/utils/api';
import LoadingPanel from '~/components/shared/LoadingPanel.vue';
import type NormalVote from '@/components/vote/NormalVote.vue';
import type PersonVote from '@/components/vote/PersonVote.vue';
import type { VoteProps } from '~/types/voteMeta';
import { getWebSocketUrl } from '@/utils/websocket';
import { useVoteId } from '@/composables/useVoteId';
import { webSocketMessages } from '#shared/variables/websocket';

definePageMeta({
  middleware: ['auth-protected', 'goto-watch-after-vote', 'goto-results-after-end', 'only-entitled-users'],
});

type VoteComponent = typeof PersonVote | typeof NormalVote;

const { voteId } = useVoteId();
const isLoading = ref(true);

const { data: voteMeta, refresh: refreshMeta } = await getVoteMeta(voteId.value);
const { data: entitlementStatus, refresh: refreshEntitlementStatus } = await getEntitlementStatus(voteId.value, {
  immediate: false,
});
const isEntitled = computed(() => entitlementStatus.value?.isEntitled ?? true);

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
}));

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: async () => {
    await refreshMeta(); // refresh vote metadata (hasStarted, isClosed) in case someone disconnects before the vote is started
    if (!voteMeta.value?.hasStarted) {
      // this is only relevant and dynamic before the vote has started
      await connectToVote(voteId.value); // connecting to the vote here instead of in `onMounted` so we can be sure the DB record is created and the entitlement set (this api call will throw an error if called after vote has started)
      send(webSocketMessages.user);
    }
    await refreshEntitlementStatus();
    isLoading.value = false;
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
    <!-- using v-show instead of v-if because v-if would create a flash of no content when the condition switches state -->
    <LoadingPanel v-show="isLoading" />

    <!-- the docs say that v-show doesn't work with <template>, so we're using a wrapper div here -->
    <!-- https://vuejs.org/guide/essentials/conditional.html#v-show -->
    <div v-show="!isLoading">
      <article v-if="!isEntitled">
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
    </div>
  </main>
</template>
