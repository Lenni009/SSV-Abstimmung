<script setup lang="ts">
import { getPublishedStatus } from '~/utils/api';
import { getWebSocketUrl } from '~/utils/websocket';
import { webSocketMessages } from '~~/shared/variables/websocket';

definePageMeta({
  middleware: ['check-existence', 'block-before-end', 'redirect-after-publish', 'redirect-creator-to-results'],
});

const { voteId } = useVoteId();

const { data: isPublished, refresh } = await getPublishedStatus(voteId.value);

useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: () => {
    refresh();
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.publish) refresh();
  },
});

watchEffect(async () => {
  if (!isPublished.value) return;
  // go to results page when vote is published
  await navigateTo(`/results/${voteId.value}`, { replace: true });
});
</script>

<template>
  <article>
    <p>Warte auf Freigabe der Ergebnisse...</p>
  </article>
</template>
