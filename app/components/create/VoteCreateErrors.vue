<script setup lang="ts">
import ErrorForbiddenType from '@/frontend/pages/ErrorForbidden.vue';
import ErrorNotFoundType from '@/frontend/pages/ErrorNotFound.vue';
import ErrorUnauthorizedType from '@/frontend/pages/ErrorUnauthorized.vue';
import LoginButton from '../shared/LoginButton.vue';
import LoadingPanel from '../shared/LoadingPanel.vue';
import { useLoginState } from '../../composables/useLoginState';
import type { VoteData } from '#shared/types/vote';
import { useVoteId } from '../../composables/useVoteId';
import { defineAsyncComponent } from 'vue';

defineProps<{
  voteMeta?: VoteData;
  isLoading: boolean;
  notFound: boolean;
  isCreator: boolean;
}>();

const { isLoggedIn } = useLoginState();
const { voteId } = useVoteId();

const ErrorNotFound = defineAsyncComponent<typeof ErrorNotFoundType>({
  loader: () => import('@/frontend/pages/ErrorNotFound.vue'),
  loadingComponent: LoadingPanel,
});

const ErrorForbidden = defineAsyncComponent<typeof ErrorForbiddenType>({
  loader: () => import('@/frontend/pages/ErrorForbidden.vue'),
  loadingComponent: LoadingPanel,
});

const ErrorUnauthorized = defineAsyncComponent<typeof ErrorUnauthorizedType>({
  loader: () => import('@/frontend/pages/ErrorUnauthorized.vue'),
  loadingComponent: LoadingPanel,
});
</script>

<template>
  <ErrorUnauthorized v-if="!isLoggedIn">
    <p>Bitte logge dich ein.</p>

    <template #links>
      <LoginButton />
      <RouterLink
        role="button"
        to="/"
        >Zurück zur Hauptseite</RouterLink
      >
    </template>
  </ErrorUnauthorized>

  <LoadingPanel v-else-if="isLoading" />

  <ErrorNotFound v-else-if="notFound" />

  <ErrorForbidden v-else-if="!isCreator">
    <p>Unzureichende Berechtigungen.</p>
    <template #links>
      <RouterLink
        :to="`/vote/${voteId}`"
        role="button"
        replace
        >Zur Abstimmung</RouterLink
      >
    </template>
  </ErrorForbidden>

  <ErrorForbidden v-else-if="voteMeta?.isClosed === true">
    <p>Die Abstimmung ist schon vorbei.</p>

    <template #links>
      <RouterLink
        :to="`/results/${voteId}`"
        role="button"
        replace
        >Ergebnisse ansehen</RouterLink
      >
    </template>
  </ErrorForbidden>

  <ErrorForbidden v-else-if="voteMeta?.hasStarted === true">
    <p>Die Abstimmung hat bereits angefangen.</p>

    <template #links>
      <RouterLink
        :to="`/watch/${voteId}`"
        role="button"
        replace
        >Zuschauen</RouterLink
      >
    </template>
  </ErrorForbidden>
</template>
