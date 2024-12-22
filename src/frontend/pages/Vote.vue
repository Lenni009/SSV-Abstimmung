<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref, shallowRef, type Component } from 'vue';
import { buildApiPath } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import type { VoteDataResponse } from '@/shared/types/contracts';

const componentToUse = shallowRef<Component>(); // Vue error message suggested to use shallowRef
const voteData = ref<VoteDataResponse>();

const { voteId } = useVoteId();

onMounted(async () => {
  const voteDataRaw = await fetch(buildApiPath(`/vote/${voteId.value}`), {
    credentials: 'include',
  });
  const voteDataResponse: VoteDataResponse = await voteDataRaw.json();
  const { isPersonVote } = voteDataResponse;
  voteData.value = voteDataResponse;

  const loadedComponent = defineAsyncComponent(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  componentToUse.value = loadedComponent;
});

// TODO: websocket to know when the vote has started
</script>

<template>
  <main>
    <div
      v-if="componentToUse === undefined"
      aria-busy="true"
    ></div>

    <component
      v-else
      :is="componentToUse"
      v-bind="voteData"
    />
  </main>
</template>
