<script setup lang="ts">
import { ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { sendVote } from '../helpers/api';
import { voteOptions } from '../../shared/variables/voteOptions';
import type { NormalVoteSubmission } from '@/shared/types/contracts';
import type { ValueOf } from '@/shared/types/utility';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';

defineProps<{
  title: string;
}>();

const toast = useToast();
const { voteId } = useVoteId();

const emit = defineEmits(['submit']);

const selectedOption = ref<ValueOf<typeof voteOptions> | ''>('');

async function submitVote() {
  if (!selectedOption.value) {
    toast.error(errorMessages.nothingSelected);
    return;
  }
  const voteSubmission: NormalVoteSubmission = {
    voteType: 'normal',
    vote: selectedOption.value,
  };
  try {
    await sendVote(voteId.value, voteSubmission);
    emit('submit');
  } catch (e) {
    console.error(e);
  }
}
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <p class="text-bold">{{ title }}</p>
    <div class="vote-wrapper">
      <label class="option-wrapper">
        <span>Ja</span>
        <input
          v-model="selectedOption"
          :value="voteOptions.agree"
          name="vote"
          type="radio"
        />
      </label>
      <label class="option-wrapper">
        <span>Nein</span>
        <input
          v-model="selectedOption"
          :value="voteOptions.disagree"
          name="vote"
          type="radio"
        />
      </label>
      <label class="option-wrapper">
        <span>Enthaltung</span>
        <input
          v-model="selectedOption"
          :value="voteOptions.abstain"
          name="vote"
          type="radio"
        />
      </label>
    </div>
    <button
      :disabled="!selectedOption"
      @click="submitVote"
    >
      Abschicken
    </button>
  </article>
</template>

<style scoped>
.vote-wrapper {
  display: flex;
  gap: 1rem 3rem;
  margin-block-end: 1rem;

  .option-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;

    input {
      margin: 0;
    }
  }
}
</style>
