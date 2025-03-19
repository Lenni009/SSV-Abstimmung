<script setup lang="ts">
import { ref } from 'vue';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../../variables/toastMessages';
import { client, freezeVoteJoin } from '../../helpers/api';
import { useVoteId } from '../../composables/useVoteId';
import type { VoteData } from '@/shared/types/vote';
import type { UserObj } from '@/shared/types/user';

defineProps<
  VoteData & {
    connectedUsers: UserObj[];
  }
>();

const toast = useToast();

const { voteId } = useVoteId();
const isLoading = ref(false);

const voteStartModal = ref<HTMLDialogElement | null>(null);

const emit = defineEmits(['start']);

async function openModal() {
  isLoading.value = true;
  await freezeVoteJoin(voteId.value, true);
  isLoading.value = false;
  voteStartModal.value?.showModal();
}
const closeModal = () => voteStartModal.value?.close();

async function startVote() {
  isLoading.value = true;
  const { data } = await client.start({ id: voteId.value }).patch();

  if (!data) {
    toast.error(errorMessages.onlyCreatorCanStart);
    isLoading.value = false;
    return;
  }

  emit('start');
}
</script>

<template>
  <article class="page-header">
    <h2 class="m-0">{{ title }}</h2>
    <button
      :aria-busy="isLoading"
      :disabled="isLoading"
      @click="openModal"
    >
      Start
    </button>
  </article>

  <dialog
    ref="voteStartModal"
    @click.self="closeModal"
  >
    <article>
      <header>
        <button
          aria-label="Schließen"
          class="close"
          form="confirm-close-form"
        ></button>
        <p class="text-bold">Abstimmung starten</p>
      </header>

      <div>
        <p>Wenn die Abstimmung gestartet wird, kann niemand mehr beitreten.</p>
        <p>Die folgenden Personen sind stimmberechtigt:</p>
        <ul>
          <li
            v-for="{ userName, userPublicId } in connectedUsers"
            :key="userPublicId"
          >
            {{ userName }}
          </li>
        </ul>
      </div>

      <form
        class="confirm-options"
        id="confirm-close-form"
        method="dialog"
      >
        <button
          :aria-busy="isLoading"
          :disabled="isLoading"
          @click="startVote"
        >
          Starten
        </button>
        <button class="secondary">Abbrechen</button>
      </form>
    </article>
  </dialog>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

.confirm-options {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
