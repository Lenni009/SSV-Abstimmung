<script setup lang="ts">
import { ref } from 'vue';

const voteTitle = ref('');

// TODO: this comes from the backend
const voteId = Math.random();
</script>

<template>
  <article>
    <h2>Wahl erstellen</h2>
    <p>Titel:</p>
    <input
      v-model="voteTitle"
      type="text"
    />
    <div class="action-buttons">
      <button>Abstimmung erstellen</button>
      <button>Wahl erstellen (3 Stimmen)</button>
      <label>
        <input type="checkbox" />
        <span>Geheime Wahl</span>
      </label>
    </div>
  </article>

  <article>
    <h2>Wahl-ID:</h2>
    <div>{{ voteId }}</div>
  </article>

  <article>
    <h2>Ergebnisse</h2>
    <!-- chart.js chart -->
  </article>
</template>

<style scoped>
.action-buttons {
  display: flex;
  align-items: center;
  gap: 1rem;
}
</style>
