<script setup lang="ts">
import { publishVote } from '~/utils/api';

const { voteId } = useVoteId();

const votePublishModal = useTemplateRef('vote-publish-modal');

const openModal = () => votePublishModal.value?.showModal();
const closeModal = () => votePublishModal.value?.close();

const isPublished = ref(false);
const isLoading = ref(false);

async function publish() {
  isLoading.value = true;
  await publishVote(voteId.value);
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
