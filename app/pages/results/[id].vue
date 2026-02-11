<script setup lang="ts">
import { getUserVoteData, getVoteMeta } from '~/utils/api';
import AwaitResults from '~/components/results/AwaitResults.vue';
import LoadingPanel from '~/components/shared/LoadingPanel.vue';
import ResultsPage from '~/components/results/ResultsPage.vue';

definePageMeta({
  middleware: ['block-before-end'],
});

const { voteId } = useVoteId();

const { loggedIn: isLoggedIn } = useUserSession();

const { data: voteMeta, refresh: refreshPublishedStatus } = await getVoteMeta(voteId.value);
const isPublished = computed(() => Boolean(voteMeta.value?.isPublished));

const needsUserCreatorData = computed(() => isLoggedIn.value && !isPublished.value);
const isLoading = ref(needsUserCreatorData.value);

const { data: userVoteData, refresh: refreshUserStatus } = await getUserVoteData(voteId.value, { immediate: false });

// using onMounted instead of watchEffect because watchEffect is not executed on the server and leads to hydration mismatches for some reason
onMounted(async () => {
  if (needsUserCreatorData.value) {
    await refreshUserStatus();
  }

  isLoading.value = false;
});
</script>

<template>
  <!-- this wouldn't get cleaned up properly without the wrapper div -->
  <div v-if="isLoading">
    <LoadingPanel />
  </div>

  <ResultsPage
    v-else-if="isPublished || userVoteData?.isCreator"
    :is-published
    @refresh-publish-status="refreshPublishedStatus"
  />

  <AwaitResults
    v-else
    @refresh-publish-status="refreshPublishedStatus"
  />
</template>
