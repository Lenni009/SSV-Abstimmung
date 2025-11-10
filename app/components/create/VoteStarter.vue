<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../../variables/toastMessages';
import { toggleVoteJoin } from '../../utils/api';
import { useVoteId } from '../../composables/useVoteId';
import type { VoteData } from '#shared/types/vote';
import type { UserObj } from '#shared/types/user';

const props = defineProps<
  VoteData & {
    connectedUsers: UserObj[];
    isJoinEnabled: boolean;
  }
>();

const toast = useToast();

const { voteId } = useVoteId();
const isLoading = ref(false);
const activeUsers = computed(() => props.connectedUsers.filter((user) => !user.isBlocked));

const voteStartModal = useTemplateRef('vote-start-modal');

const emit = defineEmits(['start']);

async function openModal() {
  isLoading.value = true;
  await toggleVoteJoin(voteId.value, false);
  isLoading.value = false;
  voteStartModal.value?.showModal();
}
const resetVoteJoinStatus = async () => await toggleVoteJoin(voteId.value, props.isJoinEnabled);

async function closeModal() {
  voteStartModal.value?.close();
  await resetVoteJoinStatus();
}

async function startVote() {
  isLoading.value = true;
  const data = await $fetch(`/api/start/${voteId.value}`, {
    method: 'PATCH',
  });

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
    ref="vote-start-modal"
    @click.self="closeModal"
  >
    <article>
      <header>
        <form
          id="cancelForm"
          method="dialog"
          @submit="resetVoteJoinStatus"
        >
          <button
            aria-label="Schließen"
            class="close"
          ></button>
        </form>
        <p class="text-bold">Abstimmung starten</p>
      </header>

      <div>
        <p>Wenn die Abstimmung gestartet wird, kann niemand mehr beitreten.</p>
        <p>Die folgenden {{ activeUsers.length }} Personen können abstimmen:</p>
        <ol>
          <li
            v-for="{ userName, userPublicId } in activeUsers"
            :key="userPublicId"
          >
            {{ userName }}
          </li>
        </ol>
      </div>

      <footer>
        <form
          class="confirm-options"
          method="dialog"
        >
          <button
            :aria-busy="isLoading"
            :disabled="isLoading"
            @click="startVote"
          >
            Starten
          </button>
          <button
            class="secondary"
            form="cancelForm"
          >
            Abbrechen
          </button>
        </form>
      </footer>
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
