<script setup lang="ts">
import ResultsTitle from '../components/ResultsTitle.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import type { VoteResultsResponse } from '@/shared/types/contracts';
import ExportButton from '../components/ExportButton.vue';

// const results: VoteResultsResponse = {
//   isSecret: false,
//   voteType: 'person',
//   voteNumbers: {
//     Person1: 3,
//     Person2: 1,
//     Person3: 0,
//   },
//   results: [
//     {
//       userId: 'Person1',
//       hasVoted: false,
//       votes: ['Person1', 'Person3', 'Person3'],
//     },
//     {
//       userId: 'Person2',
//       hasVoted: true,
//       votes: ['Person1', null, null],
//     },
//     {
//       userId: 'Person3',
//       hasVoted: true,
//       votes: ['Person3', 'Person1', 'Person1'],
//     },
//   ],
// };
const results: VoteResultsResponse = {
  isSecret: false,
  board: 'FSR IM',
  title: 'Hello?',
  voteCreator: 'Ich',
  voteCreationTimestamp: Date.now() / 1000,
  voteType: 'normal',
  voteNumbers: {
    Ja: 2,
    Nein: 1,
    Enthaltung: 0,
  },
  results: [
    {
      userId: 'Person1',
      hasVoted: true,
      vote: 'Enthaltung',
    },
    {
      userId: 'Person2',
      hasVoted: true,
      vote: 'Ja',
    },
    {
      userId: 'Person3',
      hasVoted: true,
      vote: 'Ja',
    },
    {
      userId: 'Person4',
      hasVoted: false,
      vote: 'Nein',
    },
  ],
};

// onMounted(async () => {});
</script>

<template>
  <main>
    <article>
      <div class="results-header">
        <h2>Ergebnisse</h2>
        <ExportButton :vote-data="results" />
      </div>
      <ResultsTitle v-bind="results" />
      <hr />
      <GeneralResults v-bind="results" />

      <ResultsCharts v-bind="results" />

      <VoteDetails
        v-if="!results.isSecret"
        v-bind="results"
      />

      <hr />

      <RouterLink
        role="button"
        to="/"
        >Zurück zur Hauptseite</RouterLink
      >
    </article>
  </main>
</template>

<style scoped>
.results-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  margin-block-end: 1rem;

  h2 {
    margin: 0;
  }
}
</style>
