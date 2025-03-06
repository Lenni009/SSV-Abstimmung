<script setup lang="ts">
import { computed, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import type { PersonVoteSubmission } from '@/shared/types/vote';
import { sendVote } from '../helpers/api';
import { amountOfValidVotes } from '@/shared/variables/vote';

const { voteId } = useVoteId();

defineProps<{
  title: string;
  candidates: string[];
}>();

const emit = defineEmits(['submit']);

const boxes = ref<string[]>([]);

const disableBoxes = computed(() => boxes.value.length >= amountOfValidVotes);

async function submitVote() {
  const nullArray = Array.from({ length: amountOfValidVotes }, () => null);
  const validVotes = [...boxes.value.map((item) => item.split('-').slice(0, -1).join('-')), ...nullArray].slice(
    0,
    amountOfValidVotes
  );
  const voteSubmission: PersonVoteSubmission = {
    voteType: 'person',
    votes: validVotes,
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
    <button @click="submitVote">Abschicken</button>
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
