<script setup lang="ts">
import { defineAsyncComponent, onMounted, ref, shallowRef, type Component } from 'vue';
import { buildApiPath } from '../helpers/api';
import { useVoteId } from '../composables/useVoteId';
import type { UserBlockStatusResponse, VoteDataResponse } from '@/shared/types/contracts';

const componentToUse = shallowRef<Component>(); // Vue error message suggested to use shallowRef
const voteData = ref<VoteDataResponse>();

const blockDialog = ref<HTMLDialogElement | null>(null);

const openModal = () => blockDialog.value?.showModal();

const { voteId } = useVoteId();

onMounted(async () => {
  const voteDataRaw = fetch(buildApiPath(`/vote/${voteId.value}`), {
    credentials: 'include',
  });

  const isBlockedRaw = await fetch(buildApiPath(`/block/${voteId.value}`), {
    credentials: 'include',
  });

  const { isBlocked }: UserBlockStatusResponse = await isBlockedRaw.json();
  if (isBlocked) {
    openModal();
    return;
  }

  const voteDataResponse: VoteDataResponse = await (await voteDataRaw).json();
  const { isPersonVote } = voteDataResponse;
  voteData.value = voteDataResponse;

  const loadedComponent = defineAsyncComponent(
    () => import(`../components/${isPersonVote ? 'Person' : 'Normal'}Vote.vue`)
  );
  componentToUse.value = loadedComponent;
});
</script>

<template>
  <main>
    <div
      v-if="componentToUse === undefined"
      aria-busy="true"
    ></div>

    <article v-else-if="!voteData?.hasStarted">
      <p>Die Abstimmung startet bald.</p>
    </article>

    <article v-else-if="voteData?.isClosed">
      <p>Die Abstimmung ist schon beendet.</p>
      <RouterLink
        :to="`/results/${voteId}`"
        role="button"
        >Ergebnisse Ansehen</RouterLink
      >
    </article>

    <component
      v-else
      :is="componentToUse"
      v-bind="voteData"
    />

    <dialog
      ref="blockDialog"
      @cancel.prevent
      @close.prevent
    >
      <article>
        <header>
          <p class="text-bold">Du wurdest aus der Abstimmung entfernt</p>
        </header>
        <p>Du kannst an dieser Abstimmung nicht mehr teilnehmen, allerdings kannst du noch zuschauen.</p>
        <p>Dies betrifft nur diese Abstimmung, du kannst immer noch an anderen Abstimmungen teilnehmen.</p>
        <RouterLink
          :to="`/watch/${voteId}`"
          role="button"
          >Zuschauen</RouterLink
        >
      </article>
    </dialog>
  </main>
</template>
