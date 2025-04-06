<script setup lang="ts">
import ResultsMetadata from '../components/results/ResultsMetadata.vue';
import GeneralResults from '../components/results/GeneralResults.vue';
import ResultsCharts from '../components/results/ResultsCharts.vue';
import VoteDetails from '../components/results/VoteDetails.vue';
import ExportButton from '../components/results/ExportButton.vue';
import VoteVerification from '../components/results/VoteVerification.vue';
import type { VoteResultDetails, VoteResults } from '@/shared/types/results';
import { computed, defineAsyncComponent, onMounted, ref } from 'vue';
import { getVoteMeta, getVoteResults } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import { hashStringToHex } from '../helpers/hash';
import { computedAsync } from '@vueuse/core';
import { sortObjectBasedOnArray, sortObjectByValue } from '../helpers/sort';
import { voteOptions } from '@/shared/variables/voteOptions';
import ErrorNotFoundType from './ErrorNotFound.vue';
import ErrorForbiddenType from './ErrorForbidden.vue';
import { useNameMapping } from '../composables/useNameMapping';
import LoadingPanel from '../components/shared/LoadingPanel.vue';
import type { PublicUserObj } from '@/shared/types/user';

const { voteId } = useVoteId();
const notFound = ref(false);
const isLoading = ref(true);

/*
**************************
THIS MUST NEVER BE EDITED DIRECTLY, OTHERWISE THE HASH WILL CHANGE AND INVALIDATE THE VOTE!!
**************************
*/
const results = ref<VoteResults>();

const userPublicIds = computed(() => {
  if (!results.value) return [];
  const presentPeoplePublicIds = results.value.presentPeople.map(({ userPublicId }) => userPublicId);
  const voteCreatorPublicId = results.value.createdBy.userPublicId;
  if (!presentPeoplePublicIds.includes(voteCreatorPublicId)) presentPeoplePublicIds.push(voteCreatorPublicId);
  return presentPeoplePublicIds;
});
const { nameMapping } = useNameMapping(userPublicIds);

onMounted(async () => {
  // this is split into two queries so we can properly differentiate between a 404 and 503 error code
  // kinda messy, I know, but that's what we have now
  const [resultsResponse, voteMeta] = await Promise.all([getVoteResults(voteId.value), getVoteMeta(voteId.value)]);
  notFound.value = !voteMeta;
  if (resultsResponse && voteMeta) results.value = { ...voteMeta, ...resultsResponse };
  isLoading.value = false;
});

const resultsHash = computedAsync(async () => await hashStringToHex(JSON.stringify(results.value)), null);

const sortedVoteNumbers = computed(() => {
  if (!results.value) return {};

  const isPersonVote = results.value.isPersonVote;
  // the weird spread syntax here is required because otherwise it would throw a "proxy object cannot be cloned" error
  const sortedVoteNumbers = isPersonVote
    ? sortObjectByValue({ ...results.value.voteNumbers })
    : sortObjectBasedOnArray({ ...results.value.voteNumbers }, Object.values(voteOptions));
  return sortedVoteNumbers;
});

const sortedPresentPeople = computed<PublicUserObj[]>(
  () =>
    results.value?.presentPeople
      .map(({ userPublicId }) => ({
        userPublicId,
        userName: nameMapping.value[userPublicId]?.userName ?? '',
        isNameChanged: nameMapping.value[userPublicId]?.isNameChanged ?? false,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);
const sortedVoteDetails = computed<VoteResultDetails[]>(
  () =>
    results.value?.voteDetails
      ?.map(({ userPublicId, hasVoted, vote }) => ({
        userName: nameMapping.value[userPublicId]?.userName ?? '',
        isNameChanged: nameMapping.value[userPublicId]?.isNameChanged ?? false,
        userPublicId,
        hasVoted,
        vote,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? []
);

const sortedResults = computed<VoteResults | undefined>(() => {
  if (!results.value) return;
  const creatorPublicId = results.value.createdBy.userPublicId;
  const reactiveSortedResults: VoteResults = {
    ...results.value,
    createdBy: {
      userName: nameMapping.value[creatorPublicId]?.userName ?? '',
      isNameChanged: nameMapping.value[creatorPublicId]?.isNameChanged ?? false,
      userPublicId: creatorPublicId,
    },
    voteNumbers: sortedVoteNumbers.value,
    presentPeople: sortedPresentPeople.value,
    voteDetails: sortedVoteDetails.value,
  };
  return reactiveSortedResults;
});

const ErrorNotFound = defineAsyncComponent<typeof ErrorNotFoundType>({
  loader: () => import('./ErrorNotFound.vue'),
  loadingComponent: LoadingPanel,
});

const ErrorForbidden = defineAsyncComponent<typeof ErrorForbiddenType>({
  loader: () => import('./ErrorForbidden.vue'),
  loadingComponent: LoadingPanel,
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

    <LoadingPanel v-else />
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
