<script setup lang="ts">
import { ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { sendVote } from '../helpers/api';
import { voteOptions } from '../variables/voteOptions';
import type { NormalVoteSubmission } from '@/shared/types/contracts';
import type { ValueOf } from '@/shared/types/utility';

const router = useRouter();
const { voteId } = useVoteId();

defineProps<{
  title: string;
}>();

const emit = defineEmits(['submit']);

const selectedOption = ref<ValueOf<typeof voteOptions> | ''>('');

function submitVote() {
  // TODO: add error handling
  if (!selectedOption.value) return;
  const voteSubmission: NormalVoteSubmission = {
    voteType: 'normal',
    vote: selectedOption.value,
  };
  sendVote(voteId.value, voteSubmission);
  emit('submit');
  router.push(`/watch/${voteId.value}`);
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
  gap: 3rem;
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
