<script setup lang="ts">
import { getWebSocketUrl } from '~/utils/websocket';
import { webSocketMessages } from '~~/shared/variables/websocket';

const { voteId } = useVoteId();

const emit = defineEmits(['refresh-publish-status']);

useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: () => emit('refresh-publish-status'),
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.publish) emit('refresh-publish-status');
  },
});
</script>

<template>
  <article>
    <p class="m-0">Warte auf Freigabe der Ergebnisse...</p>
  </article>
</template>
