<script setup lang="ts">
import ResultsTitle from '../components/ResultsTitle.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import type { VoteResultsResponse } from '@/shared/types/contracts';
import ExportButton from '../components/ExportButton.vue';
import { onMounted, ref } from 'vue';
import { getVoteResults } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';

const { voteId } = useVoteId();

const results = ref<VoteResultsResponse>();

onMounted(async () => {
  try {
    const resultsResponse = await getVoteResults(voteId.value);
    results.value = resultsResponse;
  } catch (e) {
    console.error(e);
  }
});
</script>

<template>
  <main>
    <article v-if="results">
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
