<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const voteId = computed(() => route.params.id);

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
  // send selectedOption to backend
}
</script>

<template>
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
          value="abstention"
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
