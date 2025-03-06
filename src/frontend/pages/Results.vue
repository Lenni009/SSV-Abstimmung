<script setup lang="ts">
import ResultsTitle from '../components/ResultsTitle.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import ExportButton from '../components/ExportButton.vue';
import VoteVerification from '../components/VoteVerification.vue';
import type { VoteResultsResponse } from '@/shared/types/results';
import { onMounted, ref } from 'vue';
import { getVoteResults } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import { hashString } from '../helpers/hash';
import { computedAsync } from '@vueuse/core';

const { voteId } = useVoteId();

const results = ref<VoteResultsResponse>();

onMounted(async () => {
  const resultsResponse = await getVoteResults(voteId.value);
  if (resultsResponse) results.value = resultsResponse;
});

const resultsHash = computedAsync(async () => await hashString(JSON.stringify(results.value)), null, { lazy: true });
</script>

<template>
  <main>
    <!-- TODO: add proper section headings -->
    <article v-if="results">
      <div class="results-header">
        <h2>Ergebnisse</h2>
        <ExportButton
          :resultsHash
          :vote-data="results"
        />
      </div>
      <ResultsTitle v-bind="results" />
      <hr />
      <GeneralResults v-bind="results" />

      <ResultsCharts v-bind="results" />

      <VoteDetails v-bind="results" />

      <VoteVerification :resultsHash />

      <hr />

      <RouterLink
        role="button"
        to="/"
        >Zurück zur Hauptseite</RouterLink
      >
    </article>

    <article
      v-else
      aria-busy="true"
    ></article>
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
