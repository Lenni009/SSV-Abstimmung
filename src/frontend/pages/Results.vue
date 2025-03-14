<script setup lang="ts">
import ResultsMetadata from '../components/ResultsMetadata.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import ExportButton from '../components/ExportButton.vue';
import VoteVerification from '../components/VoteVerification.vue';
import type { VoteResults } from '@/shared/types/results';
import { computed, onMounted, reactive, ref } from 'vue';
import { client, getVoteMeta, getVoteResults } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import { hashString } from '../helpers/hash';
import { computedAsync } from '@vueuse/core';
import { sortObjectBasedOnArray, sortObjectByValue } from '../helpers/sort';
import { voteOptions } from '@/shared/variables/voteOptions';
import ErrorNotFound from './ErrorNotFound.vue';
import ErrorForbidden from './ErrorForbidden.vue';
import { overrideName } from '../helpers/nameOverride';

const { voteId } = useVoteId();
const notFound = ref(false);
const isLoading = ref(true);

const results = ref<VoteResults>();
const nameMapping: Record<number, string> = reactive({});

onMounted(async () => {
  isLoading.value ||= true;
  // this is split into two queries so we can properly differentiate between a 404 and 503 error code
  // kinda messy, I know, but that's what we have now
  const [resultsResponse, voteMeta] = await Promise.all([getVoteResults(voteId.value), getVoteMeta(voteId.value)]);
  notFound.value = !voteMeta;
  if (!resultsResponse || !voteMeta) {
    isLoading.value = false;
    return;
  }
  results.value = { ...voteMeta, ...resultsResponse };
  isLoading.value = false;

  const presentPeopleIndices = resultsResponse.presentPeople.map(({ userIndex }) => userIndex);
  const voteCreatorIndex = voteMeta.userIndex;
  if (!presentPeopleIndices.includes(voteCreatorIndex)) presentPeopleIndices.push(voteCreatorIndex);

  const { data } = await client.useralias.get({ query: { indices: presentPeopleIndices } });
  if (!data) return;

  Object.assign(nameMapping, data);
});

const resultsHash = computedAsync(async () => await hashString(JSON.stringify(results.value)), null, { lazy: true });

const sortedVoteNumbers = computed(() => {
  if (!results.value) return {};

  const isPersonVote = results.value.isPersonVote;
  const sortedVoteNumbers = isPersonVote
    ? sortObjectByValue(results.value.voteNumbers)
    : sortObjectBasedOnArray(results.value.voteNumbers, Object.values(voteOptions));
  return sortedVoteNumbers;
});

const sortedPresentPeople = computed(
  () =>
    results.value?.presentPeople
      .map(({ userIndex, userName }) => ({ userIndex, userName: overrideName(userIndex, nameMapping) ?? userName }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);
// the order of items in the object in this mapping function is important for an array destructure operation in the VoteDetails component!
const sortedVoteDetails = computed(
  () =>
    results.value?.voteDetails
      ?.map(({ userIndex, userName, hasVoted, vote }) => ({
        userIndex,
        userName: overrideName(userIndex, nameMapping) ?? userName,
        hasVoted,
        vote,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);

const sortedResults = computed(() => {
  if (!results.value) return;
  const reactiveSortedResults: VoteResults = {
    ...results.value,
    createdBy: overrideName(results.value.userIndex, nameMapping) ?? results.value.createdBy,
    voteNumbers: sortedVoteNumbers.value,
    presentPeople: sortedPresentPeople.value,
    voteDetails: sortedVoteDetails.value,
  };
  return reactiveSortedResults;
});
</script>

<template>
  <ErrorNotFound v-if="notFound" />

  <ErrorForbidden v-else-if="!results && !isLoading">
    <p>Abstimmung läuft noch.</p>

    <RouterLink
      :to="`/watch/${voteId}`"
      role="button"
      replace
      >Zuschauen</RouterLink
    >
  </ErrorForbidden>

  <main v-else>
    <article v-if="sortedResults">
      <div class="results-header">
        <h2 class="m-0">Ergebnisse</h2>
        <ExportButton
          :resultsHash
          :vote-data="sortedResults"
        />
      </div>

      <div class="results-meta">
        <GeneralResults v-bind="sortedResults" />

        <ResultsMetadata v-bind="sortedResults" />
      </div>

      <ResultsCharts v-bind="sortedResults" />

      <VoteDetails v-bind="sortedResults" />

      <VoteVerification :resultsHash />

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
  align-items: center;
  gap: 1rem;
  margin-block-end: 1rem;
}

.results-meta {
  display: flex;
  flex-flow: wrap-reverse;
  gap: 0 1rem;

  & > * {
    flex-grow: 1;
  }
}
</style>
