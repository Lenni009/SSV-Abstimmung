<script setup lang="ts">
import { markVoteAsDeleted } from '~/utils/api';
import BaseButton from './BaseButton.vue';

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
    return;
  }
  await navigateTo('/');
}
</script>

<template>
  <BaseButton
    background-color="red"
    title="Abstimmung Löschen"
    @click="openModal"
  >
    <template v-if="showText">Abstimmung Löschen</template>
    <Icon name="material-symbols:delete"
  /></BaseButton>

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
          <BaseButton
            :aria-busy="isLoading"
            :disabled="isLoading"
            background-color="red"
            @click="deleteVote"
          >
            Starten
          </BaseButton>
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
