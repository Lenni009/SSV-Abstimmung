<script setup lang="ts">
import { markVoteAsDeleted } from '~/utils/api';

defineProps<{
  showText?: boolean;
}>();

const { voteId } = useVoteId();

const isLoading = ref(false);

const deleteLinkModal = useTemplateRef('vote-delete-modal');

const openModal = () => deleteLinkModal.value?.showModal();
const closeModal = () => deleteLinkModal.value?.close();

async function deleteVote() {
  isLoading.value = true;
  const isDeleted = await markVoteAsDeleted(voteId.value);

  if (!isDeleted) {
    isLoading.value = false;
    closeModal();
    return;
  }
  await navigateTo('/');
}
</script>

<template>
  <!-- TODO: proper red background styling -->
  <button
    class="outline delete-button"
    title="Abstimmung Löschen"
    @click="openModal"
  >
    <Icon name="material-symbols:delete" />
    <template v-if="showText">Abstimmung Löschen</template>
  </button>

  <dialog
    ref="vote-delete-modal"
    @click.self="closeModal"
  >
    <article>
      <header>
        <form
          id="cancelDelete"
          method="dialog"
        >
          <button
            aria-label="Schließen"
            class="close"
          ></button>
        </form>
        <p class="text-bold">Abstimmung löschen</p>
      </header>

      <div>
        <p>Willst du die Abstimmung wirklich löschen?</p>
        <p>Gelöschte Abstimmungen können nur durch die Serveradmins des FSR IM wiederhergestellt werden.</p>
      </div>

      <footer>
        <form
          class="confirm-options"
          method="dialog"
        >
          <button
            :aria-busy="isLoading"
            :disabled="isLoading"
            @click="deleteVote"
          >
            Löschen
          </button>
          <button
            class="secondary"
            form="cancelDelete"
          >
            Abbrechen
          </button>
        </form>
      </footer>
    </article>
  </dialog>
</template>

<style scoped>
.delete-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  aspect-ratio: 1;
  border-color: red;
  color: red;

  &:hover {
    background-color: red;
    color: white;
  }
}
</style>
