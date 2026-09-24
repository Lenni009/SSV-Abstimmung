<script setup lang="ts">
import { getVoteMeta, getVoteResults } from '@/utils/api';
import { sortObjectBasedOnArray, sortObjectByValue } from '@/utils/sort';
import ActionButtonWrapper from '~/components/shared/ActionButtonWrapper.vue';
import CreatorButtonWrapper from '~/components/shared/CreatorButtonWrapper.vue';
import DeleteButton from '~/components/shared/DeleteButton.vue';
import ExportButton from './ExportButton.vue';
import GeneralResults from './GeneralResults.vue';
import LoadingPanel from '@/components/shared/LoadingPanel.vue';
import type { PublicUserObj } from '#shared/types/user';
import PublishBanner from '~/components/results/PublishBanner.vue';
import ResultsCharts from './ResultsCharts.vue';
import ResultsMetadata from './ResultsMetadata.vue';
import VoteDetails from './VoteDetails.vue';
import type { VoteResultDetails } from '#shared/types/results';
import type { VoteResults } from '~/types/voteMeta';
import VoteVerification from './VoteVerification.vue';
import { cleanVoteResults } from '#shared/utils/result';
import { hashStringToHex } from '#shared/utils/hash';
import { useVoteId } from '@/composables/useVoteId';
import { voteOptions } from '#shared/variables/voteOptions';

const props = defineProps<{
  isPublished: boolean;
}>();

const emit = defineEmits(['refresh-publish-status']);

const { voteId } = useVoteId();

const { data: voteMeta } = await getVoteMeta(voteId.value);
const resultsResponse = await getVoteResults(voteId.value);

/*
**************************
THIS MUST NEVER BE EDITED DIRECTLY, OTHERWISE THE HASH WILL CHANGE AND INVALIDATE THE VOTE!!
**************************
*/
const results = computed<VoteResults | undefined>(() => {
  if (!voteMeta?.value || !resultsResponse?.value) return;

  const resultData = { ...voteMeta.value, ...resultsResponse.value };
  const data = cleanVoteResults(resultData); // zod has authority over the hash
  return data;
});

const userPublicIds = computed(() => {
  if (!results.value) return [];
  const presentPeoplePublicIds = results.value.presentPeople.map(({ userPublicId }) => userPublicId);
  const voteCreatorPublicId = results.value.createdBy.userPublicId;
  if (!presentPeoplePublicIds.includes(voteCreatorPublicId)) presentPeoplePublicIds.push(voteCreatorPublicId);
  return presentPeoplePublicIds;
});
const { nameMapping } = useNameMapping(userPublicIds);

const resultsHash = computedAsync(() => hashStringToHex(JSON.stringify(results.value)), null);

const sortedVoteNumbers = computed(() => {
  if (!results.value) return {};

  const isPersonVote = results.value.isPersonVote;
  // the weird spread syntax here is required because otherwise it would throw a "proxy object cannot be cloned" error
  return isPersonVote
    ? sortObjectByValue({ ...results.value.voteNumbers })
    : sortObjectBasedOnArray({ ...results.value.voteNumbers }, Object.values(voteOptions));
});

const sortedPresentPeople = computed<PublicUserObj[]>(
  () =>
    results.value?.presentPeople
      .map(({ userPublicId }) => ({
        userPublicId,
        userName: nameMapping.value[userPublicId]?.userName ?? '',
        isNameChanged: nameMapping.value[userPublicId]?.isNameChanged ?? false,
      }))
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? [],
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
      .toSorted((a, b) => a.userName.localeCompare(b.userName)) ?? [],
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
    <!-- this is just an empty container so we can teleport things here -->
    <div id="publish-card-anchor"></div>

    <article v-if="sortedResults">
      <div class="results-header">
        <h2 class="m-0">Ergebnisse</h2>
        <ActionButtonWrapper>
          <ExportButton
            :resultsHash
            :vote-data="sortedResults"
          />
          <CreatorButtonWrapper>
            <PublishBanner
              v-if="!isPublished"
              @refresh-publish-status="emit('refresh-publish-status')"
            />
            <DeleteButton />
          </CreatorButtonWrapper>
        </ActionButtonWrapper>
      </div>

      <div class="results-meta">
        <GeneralResults v-bind="sortedResults" />

        <ResultsMetadata v-bind="sortedResults" />
      </div>

      <ResultsCharts v-bind="sortedResults" />

      <VoteDetails v-bind="sortedResults" />

      <VoteVerification :resultsHash />

      <NuxtLink
        role="button"
        to="/"
        >Zurück zur Hauptseite</NuxtLink
      >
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
