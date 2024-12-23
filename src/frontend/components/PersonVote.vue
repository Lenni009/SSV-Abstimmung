<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useVoteId } from '../composables/useVoteId';
import type { PersonVoteSubmission } from '@/shared/types/contracts';
import { sendVote } from '../helpers/api';

const router = useRouter();
const { voteId } = useVoteId();

defineProps<{
  title: string;
  candidates: string[];
}>();

const emit = defineEmits(['submit']);

const boxes = ref<string[]>([]);

const amounfOfValidVotes = 3;

const disableBoxes = computed(() => boxes.value.length >= amounfOfValidVotes);

function submitVote() {
  const validVotes = boxes.value.slice(0, amounfOfValidVotes).map((item) => item.split('-').slice(0, -1).join('-'));
  const voteSubmission: PersonVoteSubmission = {
    voteType: 'person',
    votes: validVotes,
  };
  sendVote(voteId.value, voteSubmission);
  emit('submit');
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <p>Du hast insgesamt <span class="text-bold">3</span> Stimmen</p>
    <p class="text-bold">{{ title }}</p>
    <article
      v-for="candidate in candidates"
      class="person-vote-card"
    >
      <div>{{ candidate }}</div>
      <input
        v-for="n in amounfOfValidVotes"
        v-model="boxes"
        :value="`${candidate}-${n}`"
        :disabled="disableBoxes && !boxes.includes(`${candidate}-${n}`)"
        type="checkbox"
      />
    </article>
    <button @click="submitVote">Abschicken</button>
  </article>
</template>

<style scoped>
.person-vote-card {
  display: flex;
  gap: 1rem;
  align-items: end;
}
</style>
