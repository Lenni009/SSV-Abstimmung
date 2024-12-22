<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';

const router = useRouter();
const { voteId } = useVoteId();

onMounted(() => {
  /*
   const voteDataResponse = await fetch(); // get vote data from backend
   const voteData = await voteData.json();
   voteTitle.value = voteData.voteTitle;
   */
});

const selectedOption = ref('');

// TODO: this comes from the backend
const voteTitle = ref('Ist Gras grün?');

function submitVote() {
  // TODO: send selectedOption to backend
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <main>
    <article>
      <h2>Abstimmung</h2>
      <p class="text-bold">{{ voteTitle }}</p>
      <div class="vote-wrapper">
        <label class="option-wrapper">
          <span>Ja</span>
          <input
            v-model="selectedOption"
            name="vote"
            type="radio"
            value="agree"
          />
        </label>
        <label class="option-wrapper">
          <span>Nein</span>
          <input
            v-model="selectedOption"
            name="vote"
            type="radio"
            value="disagree"
          />
        </label>
        <label class="option-wrapper">
          <span>Enthaltung</span>
          <input
            v-model="selectedOption"
            name="vote"
            type="radio"
            value="abstain"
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
  </main>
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
