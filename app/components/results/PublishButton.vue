<script setup lang="ts">
import { publishVote } from '~/utils/api';
import { getWebSocketUrl } from '~/utils/websocket';
import { webSocketMessages } from '~~/shared/variables/websocket';

const { voteId } = useVoteId();

const votePublishModal = useTemplateRef('vote-publish-modal');

const openModal = () => votePublishModal.value?.showModal();
const closeModal = () => votePublishModal.value?.close();

const isPublished = ref(false);
const isLoading = ref(false);

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
});

async function publish() {
  isLoading.value = true;
  const success = await publishVote(voteId.value);
  if (success) send(webSocketMessages.publish);
  isPublished.value = false;
  isLoading.value = false;
}
</script>

<template>
  <template v-if="!isPublished">
    <button @click="openModal">Veröffentlichen</button>

    <dialog
      ref="vote-publish-modal"
      @click.self="closeModal"
    >
      <article>
        <header>
          <form method="dialog">
            <button
              aria-label="Schließen"
              class="close"
            ></button>
          </form>
          <p class="text-bold">Ergebnisse Veröffentlichen</p>
        </header>

        <div>
          <p>Willst du die Ergebnisse veröffentlichen?</p>
          <p>Nach der Veröffentlichung sind die Ergebnisse öffentlich für alle sichtbar.</p>
        </div>

        <footer>
          <form method="dialog">
            <button
              :aria-busy="isLoading"
              :disabled="isLoading"
              @click="publish"
            >
              Veröffentlichen
            </button>
            <button class="secondary">Abbrechen</button>
          </form>
        </footer>
      </article>
    </dialog>
  </template>
</template>
