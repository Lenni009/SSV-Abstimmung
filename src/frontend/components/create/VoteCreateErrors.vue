<script setup lang="ts">
import ErrorForbidden from '@/frontend/pages/ErrorForbidden.vue';
import ErrorNotFound from '@/frontend/pages/ErrorNotFound.vue';
import ErrorUnauthorized from '@/frontend/pages/ErrorUnauthorized.vue';
import LoginButton from '../shared/LoginButton.vue';
import LoadingPanel from '../shared/LoadingPanel.vue';
import { useAuthState } from '../../composables/useAuthState';
import type { VoteData } from '@/shared/types/vote';
import { useVoteId } from '../../composables/useVoteId';

defineProps<{
  voteMeta?: VoteData;
  isLoading: boolean;
  notFound: boolean;
}>();

const { isLoggedIn } = useAuthState();
const { voteId } = useVoteId();
</script>

<template>
  <LoadingPanel v-if="isLoading" />

  <ErrorNotFound v-else-if="notFound" />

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

  <ErrorUnauthorized v-else-if="!isLoggedIn">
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
</template>
