<script setup lang="ts">
import { useToast } from 'vue-toastification';
import { errorMessages } from '../../variables/toastMessages';
import { toggleVoteJoin } from '../../utils/api';
import { useVoteId } from '../../composables/useVoteId';
import type { UserObj } from '#shared/types/user';
import type { VoteMeta } from '~/types/voteMeta';
import CreatorButtonWrapper from '../shared/CreatorButtonWrapper.vue';
import DeleteButton from '../shared/DeleteButton.vue';
import ActionButtonWrapper from '../shared/ActionButtonWrapper.vue';

const props = defineProps<
  VoteMeta & {
    connectedUsers: UserObj[];
  }
>();

const toast = useToast();

const { isJoinEnabled } = useJoinEnabledState();

const { voteId } = useVoteId();
const isLoading = ref(false);
const activeUsers = computed(() => props.connectedUsers.filter((user) => user.isEntitled));

const voteStartModal = useTemplateRef('vote-start-modal');

const emit = defineEmits(['start']);

async function openModal() {
  isLoading.value = true;
  await toggleVoteJoin(voteId.value, false);
  isLoading.value = false;
  voteStartModal.value?.showModal();
}
const resetVoteJoinStatus = async () => await toggleVoteJoin(voteId.value, isJoinEnabled.value);

async function closeModal() {
  voteStartModal.value?.close();
  await resetVoteJoinStatus();
}

async function startVote() {
  isLoading.value = true;
  try {
    await $fetch(`/api/start/${voteId.value}`, {
      method: 'PATCH',
    });
    emit('start');
  } catch {
    toast.error(errorMessages.voteStartFailed);
    isLoading.value = false;
  }
}
</script>

<template>
  <article class="page-header">
    <h2 class="m-0">{{ title }}</h2>
    <ActionButtonWrapper>
      <button
        :aria-busy="isLoading"
        :disabled="isLoading"
        @click="openModal"
      >
        Start
      </button>
      <CreatorButtonWrapper>
        <DeleteButton />
      </CreatorButtonWrapper>
    </ActionButtonWrapper>
  </article>

  <dialog
    ref="vote-start-modal"
    @click.self="closeModal"
  >
    <article>
      <header>
        <form
          id="cancelStart"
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
        <form method="dialog">
          <button
            :aria-busy="isLoading"
            :disabled="isLoading"
            @click="startVote"
          >
            Starten
          </button>
          <button
            class="secondary"
            form="cancelStart"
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
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
</style>
