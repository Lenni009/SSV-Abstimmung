<script setup lang="ts">
import ResultsMetadata from '@/components/results/ResultsMetadata.vue';
import GeneralResults from '@/components/results/GeneralResults.vue';
import ResultsCharts from '@/components/results/ResultsCharts.vue';
import VoteDetails from '@/components/results/VoteDetails.vue';
import ExportButton from '@/components/results/ExportButton.vue';
import VoteVerification from '@/components/results/VoteVerification.vue';
import type { VoteResultDetails } from '#shared/types/results';
import { getVoteMeta, getVoteResults } from '@/utils/api';
import { useVoteId } from '@/composables/useVoteId';
import { hashStringToHex } from '#shared/utils/hash';
import { sortObjectBasedOnArray, sortObjectByValue } from '@/utils/sort';
import { voteOptions } from '#shared/variables/voteOptions';
import { useNameMapping } from '@/composables/useNameMapping';
import type { PublicUserObj } from '#shared/types/user';
import LoadingPanel from '@/components/shared/LoadingPanel.vue';
import DeleteButton from '~/components/shared/DeleteButton.vue';
import type { VoteResults } from '~/types/voteMeta';

definePageMeta({
  middleware: ['check-existence', 'block-before-end'],
});

const { voteId } = useVoteId();
const notFound = ref(false);
const isLoading = ref(true);

const { data: voteMeta } = await getVoteMeta(voteId.value);
const resultsResponse = await getVoteResults(voteId.value);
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

watchEffect(() => {
  // this is split into two queries so we can properly differentiate between a 404 and 503 error code
  // kinda messy, I know, but that's what we have now
  notFound.value = !voteMeta?.value;
  if (resultsResponse?.value && voteMeta?.value) results.value = { ...voteMeta.value, ...resultsResponse.value };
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
</script>

<template>
  <main>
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

      <div class="bottom-nav">
        <NuxtLink
          role="button"
          to="/"
          >Zurück zur Hauptseite</NuxtLink
        >

        <!-- TODO: find proper position on this page -->
        <DeleteButton show-text />
      </div>
    </article>

    <LoadingPanel v-else />
  </main>
</template>

<style scoped>
.bottom-nav {
  display: flex;
  justify-content: space-between;
}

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
    flex: 1;
  }
}
</style>
