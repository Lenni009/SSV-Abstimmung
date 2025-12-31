<script setup lang="ts">
import { getPublishedStatus, publishVote } from '~/utils/api';
import { getWebSocketUrl } from '~/utils/websocket';
import { webSocketMessages } from '~~/shared/variables/websocket';

const { voteId } = useVoteId();

const votePublishModal = useTemplateRef('vote-publish-modal');

const openModal = () => votePublishModal.value?.showModal();
const closeModal = () => votePublishModal.value?.close();

const { data: publishedStatus } = await getPublishedStatus(voteId.value);
const isLoading = ref(false);

const serverPublishedValue = computed(() => publishedStatus.value?.isPublished ?? false);
const isPublished = ref(false);

syncRefs(serverPublishedValue, isPublished);

const { send, open, close } = useWebSocket(getWebSocketUrl(voteId.value), {
  immediate: false,
  autoConnect: false,
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
});

watchEffect(() => {
  if (isPublished.value) {
    close();
  } else {
    open();
  }
});

async function publish() {
  isLoading.value = true;
  const success = await publishVote(voteId.value);
  send(webSocketMessages.publish);
  isPublished.value = success;
  isLoading.value = false;
}
</script>

<template>
  <template v-if="!isPublished">
    <ClientOnly>
      <!-- non `#teleports` teleports are only possible with <ClientOnly> https://nuxt.com/docs/4.x/api/components/teleports -->
      <Teleport to="#banner-area">
        <div class="publish-banner">
          <p class="container banner-text">
            Die Ergebnisse dieser Abstimmung sind noch nicht veröffentlicht und nur für dich sichtbar.
            <button
              class="publish-button"
              @click="openModal"
            >
              Veröffentlichen
            </button>
          </p>
        </div>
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
</template>

<style scoped>
.publish-banner {
  display: flex;
  justify-content: center;
  background-color: red;
  padding-block-end: 0.25rem;

  .banner-text {
    color: white; /* white only has a 4.00 contrast to red whereas black would have 5.25, but white looks better IMO */
    text-align: center;
    text-wrap: balance;
    margin: 0;

    .publish-button {
      all: unset;
      text-decoration: underline;

      &:hover {
        cursor: pointer;
      }
    }
  }
}
</style>
