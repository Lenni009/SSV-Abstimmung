<script setup lang="ts">
import { ref } from 'vue';

const selectedOption = ref('');

// TODO: this comes from the backend
const voteTitle = ref('Ist Gras grün?');
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <p class="vote-title">{{ voteTitle }}</p>
    <div class="vote-wrapper">
      <label class="option-wrapper">
        <span>Ja</span>
        <input
          v-model="selectedOption"
          name="topic"
          type="radio"
          value="agree"
        />
      </label>
      <label class="option-wrapper">
        <span>Nein</span>
        <input
          v-model="selectedOption"
          name="topic"
          type="radio"
          value="disagree"
        />
      </label>
      <label class="option-wrapper">
        <span>Enthaltung</span>
        <input
          v-model="selectedOption"
          name="topic"
          type="radio"
          value="abstinence"
        />
      </label>
    </div>
  </article>
</template>

<style scoped>
.vote-title {
  font-weight: bold;
}

.vote-wrapper {
  display: flex;
  gap: 3rem;

  .option-wrapper {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    align-items: center;

    input {
      margin: 0;
    }
  }
}
</style>
