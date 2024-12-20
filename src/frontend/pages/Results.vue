<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ResultsTitle from '../components/ResultsTitle.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';

const title = ref('Ist Gras grün?');
const voteCreator = ref('user.name');
const voteCreationTimestamp = ref(0);

const isSecret = ref(false);
const results = {
  Person1: ['Person1', 'Person2', 'Person3'],
  Person2: ['Person1'],
  Person3: [],
};

// onMounted(async () => {});
</script>

<template>
  <article>
    <h2>Ergebnisse</h2>
    <ResultsTitle
      :title
      :vote-creation-timestamp
      :vote-creator
    />
    <hr />
    <GeneralResults
      :is-secret
      :results
    />

    <ResultsCharts />

    <VoteDetails />

    <hr />

    <RouterLink
      role="button"
      to="/"
      >Zurück zur Hauptseite</RouterLink
    >
  </article>
</template>
