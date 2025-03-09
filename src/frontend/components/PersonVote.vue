<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import type { PersonVoteSubmission } from '@/shared/types/vote';
import { amountOfValidVotes } from '@/shared/variables/vote';
import SubmitButton from './SubmitButton.vue';

defineProps<{
  title: string;
  candidates: string[];
}>();

const emit = defineEmits(['submit']);

const boxes = ref<string[]>([]);

const disableBoxes = computed(() => boxes.value.length >= amountOfValidVotes);

const voteData = computed(() => {
  const nullArray = Array.from({ length: amountOfValidVotes }, () => null);
  const validVotes = [...boxes.value.map((item) => item.split('-').slice(0, -1).join('-')), ...nullArray].slice(
    0,
    amountOfValidVotes
  );
  return validVotes;
});
const voteSubmission: PersonVoteSubmission = reactive({
  voteType: 'person',
  votes: voteData,
});
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <p>
      Du hast insgesamt <span class="text-bold">{{ amountOfValidVotes }}</span> Stimmen.
    </p>
    <p class="text-bold">{{ title }}</p>
    <article
      v-for="candidate in candidates"
      class="person-vote-card"
    >
      <div>{{ candidate }}</div>
      <div class="vote-boxes">
        <input
          v-for="n in amountOfValidVotes"
          v-model="boxes"
          :disabled="disableBoxes && !boxes.includes(`${candidate}-${n}`)"
          :value="`${candidate}-${n}`"
          type="checkbox"
        />
      </div>
    </article>
    <SubmitButton
      :vote-submission
      @submit="emit('submit')"
    />
  </article>
</template>

<style scoped>
.person-vote-card {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  align-items: end;

  .vote-boxes {
    display: flex;
    gap: 1rem;
    flex-wrap: wrap;
  }
}
</style>
