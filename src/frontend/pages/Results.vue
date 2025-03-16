<script setup lang="ts">
import ResultsMetadata from '../components/ResultsMetadata.vue';
import GeneralResults from '../components/GeneralResults.vue';
import ResultsCharts from '../components/ResultsCharts.vue';
import VoteDetails from '../components/VoteDetails.vue';
import ExportButton from '../components/ExportButton.vue';
import VoteVerification from '../components/VoteVerification.vue';
import type { VoteResults } from '@/shared/types/results';
import { computed, onMounted, ref } from 'vue';
import { getVoteMeta, getVoteResults } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import { hashString } from '../helpers/hash';
import { computedAsync } from '@vueuse/core';
import { sortObjectBasedOnArray, sortObjectByValue } from '../helpers/sort';
import { voteOptions } from '@/shared/variables/voteOptions';
import ErrorNotFound from './ErrorNotFound.vue';
import ErrorForbidden from './ErrorForbidden.vue';
import { overrideName } from '../helpers/nameOverride';
import { useNameMapping } from '../composables/useNameMapping';

const { voteId } = useVoteId();
const notFound = ref(false);
const isLoading = ref(true);

const results = ref<VoteResults>();
const userPublicIds = computed(() => {
  if (!results.value) return [];
  const presentPeoplePublicIds = results.value.presentPeople.map(({ userPublicId }) => userPublicId);
  const voteCreatorPublicId = results.value.userPublicId;
  if (!presentPeoplePublicIds.includes(voteCreatorPublicId)) presentPeoplePublicIds.push(voteCreatorPublicId);
  return presentPeoplePublicIds;
});
const { nameMapping } = useNameMapping(userPublicIds);

onMounted(async () => {
  isLoading.value ||= true;
  // this is split into two queries so we can properly differentiate between a 404 and 503 error code
  // kinda messy, I know, but that's what we have now
  const [resultsResponse, voteMeta] = await Promise.all([getVoteResults(voteId.value), getVoteMeta(voteId.value)]);
  notFound.value = !voteMeta;
  if (resultsResponse && voteMeta) results.value = { ...voteMeta, ...resultsResponse };
  isLoading.value = false;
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
      .map(({ userPublicId, userName }) => ({
        userPublicId,
        userName: overrideName(userPublicId, nameMapping.value) ?? userName,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);
const sortedVoteDetails = computed(
  () =>
    results.value?.voteDetails
      ?.map(({ userPublicId, userName, hasVoted, vote }) => ({
        userName: overrideName(userPublicId, nameMapping.value) ?? userName,
        userPublicId,
        hasVoted,
        vote,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);

const sortedResults = computed(() => {
  if (!results.value) return;
  const reactiveSortedResults: VoteResults = {
    ...results.value,
    createdBy: overrideName(results.value.userPublicId, nameMapping.value) ?? results.value.createdBy,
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

    <template #links>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        replace
        >Zuschauen</RouterLink
      >
    </template>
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
