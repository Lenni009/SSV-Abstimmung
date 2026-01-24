<script setup lang="ts">
import { getWebSocketUrl } from '~/utils/websocket';
import { webSocketMessages } from '~~/shared/variables/websocket';

const { voteId } = useVoteId();

const emitName = 'refresh-publish-status'; // this is here so SonarQube doesn't complain
const emit = defineEmits([emitName]);

useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: () => emit(emitName),
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.publish) emit(emitName);
  },
});
</script>

<template>
  <article>
    <p class="m-0">Warte auf Freigabe der Ergebnisse...</p>
  </article>
</template>
