<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useVoteId } from '../composables/useVoteId';

const router = useRouter();
const { voteId } = useVoteId();

// TODO: this comes from the backend
const voteTitle = ref('Wer soll das Amt übernehmen?');

const boxes = ref<string[]>([]);

// TODO: get this data from backend
const candidates = ref(['Person1', 'Person2']);

const amounfOfValidVotes = 3;

const disableBoxes = computed(() => boxes.value.length >= amounfOfValidVotes);

function submitVote() {
  const validVotes = boxes.value.slice(0, amounfOfValidVotes);
  // TODO: send this to the backend
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <main>
    <article>
      <h2>Abstimmung</h2>
      <p>Du hast insgesamt <span class="text-bold">3</span> Stimmen</p>
      <p class="text-bold">{{ voteTitle }}</p>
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
  </main>
</template>

<style scoped>
.person-vote-card {
  display: flex;
  gap: 1rem;
  align-items: end;
}
</style>
