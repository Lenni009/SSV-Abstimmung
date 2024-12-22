<script setup lang="ts">
import { onMounted, ref } from 'vue';
import ResultsTitle from '../components/ResultsTitle.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import type { VoteResultsResponse } from '@/shared/types/contracts';

const title = ref('Ist Gras grün?');
const voteCreator = ref('user.name');
const voteCreationTimestamp = ref(0);

const isSecret = ref(false);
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
      <h2>Ergebnisse</h2>
      <ResultsTitle
        :title
        :vote-creation-timestamp
        :vote-creator
      />
      <hr />
      <GeneralResults v-bind="results" />

      <ResultsCharts v-bind="results" />

      <VoteDetails
        v-if="!isSecret"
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
