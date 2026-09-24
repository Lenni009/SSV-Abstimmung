<script setup lang="ts">
import { getWebSocketUrl } from '~/utils/websocket';
import { publishVote } from '~/utils/api';
import { webSocketMessages } from '~~/shared/variables/websocket';

const { voteId } = useVoteId();

const emit = defineEmits(['refresh-publish-status']);

const votePublishModal = useTemplateRef('vote-publish-modal');

const openModal = () => votePublishModal.value?.showModal();
const closeModal = () => votePublishModal.value?.close();

const isLoading = ref(false);
const isPublished = ref(false);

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
  emit('refresh-publish-status');
  send(webSocketMessages.publish);
  isPublished.value = success;
  isLoading.value = false;
}
</script>

<template>
  <ClientOnly>
    <!-- non `#teleports` teleports are only possible with <ClientOnly> https://nuxt.com/docs/4.x/api/components/teleports -->
    <Teleport to="#publish-card-anchor">
      <article class="publish-card">
        <header class="publish-header text-bold">Veröffentlichen</header>
        <div class="publish-body">
          <p class="publish-body-text">
            Die Ergebnisse dieser Abstimmung sind noch nicht veröffentlicht und sind nur für dich sichtbar.
          </p>
          <button @click="openModal">Veröffentlichen</button>
        </div>
      </article>
    </Teleport>
  </ClientOnly>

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

<style scoped>
.publish-card {
  background-color: alpha(from red / 25%);

  .publish-header {
    background-color: red;
    border-bottom-color: transparent;
    color: white; /* white only has a 4.00 contrast to red whereas black would have 5.25, but white looks better IMO */
  }

  .publish-body {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    flex-direction: column;
    gap: 0.5rem;

    .publish-body-text {
      margin: 0;
      text-align: center;
      text-wrap: balanced;
    }
  }
}
</style>
