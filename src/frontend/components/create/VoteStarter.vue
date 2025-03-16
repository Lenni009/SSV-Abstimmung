<script setup lang="ts">
import { ref } from 'vue';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../../variables/toastMessages';
import { client } from '../../helpers/api';
import { useVoteId } from '../../composables/useVoteId';
import type { VoteData } from '@/shared/types/vote';

defineProps<VoteData>();

const toast = useToast();

const { voteId } = useVoteId();
const isLoading = ref(false);

const emit = defineEmits(['start']);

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
      @click="startVote"
    >
      Start
    </button>
  </article>
</template>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}
</style>
