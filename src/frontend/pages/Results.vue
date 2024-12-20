<script setup lang="ts">
import { onMounted, ref } from 'vue';

const title = ref('Ist Gras grün?');
const voteCreator = ref('user.name');
const voteCreationDate = ref(new Date().toLocaleDateString());

// onMounted(async () => {});
</script>

<template>
  <article>
    <h2>Ergebnisse</h2>
    <section class="title-section">
      <h3>{{ title }}</h3>
      <div class="vote-meta">
        <p>Erstellt von: {{ voteCreator }}</p>
        <p>Erstellt am: {{ voteCreationDate }}</p>
      </div>
    </section>
    <hr />
    <section>
      <!-- general results (agree: 4, disagree: 2, abstain: 1) -->
    </section>
    <hr />
    <section>
      <!-- chart.js chart -->
    </section>
    <hr />
    <section>
      <!-- Who has voted for what -->
    </section>

    <RouterLink
      role="button"
      to="/"
      >Zurück zur Hauptseite</RouterLink
    >
  </article>
</template>

<style scoped>
.title-section {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;

  h3 {
    margin: 0;
  }

  .vote-meta {
    display: flex;
    flex-direction: column;

    p {
      margin: 0;
    }
  }
}
</style>
