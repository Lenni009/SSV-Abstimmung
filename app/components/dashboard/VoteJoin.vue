<script setup lang="ts">
import { ref } from 'vue';
import { useLoginState } from '../../composables/useLoginState';
import { getVoteMeta } from '../../utils/api';
import { useToast } from 'vue-toastification';
import { infoMessages } from '../../variables/toastMessages';
import ExpandableCard from './ExpandableCard.vue';

const toast = useToast();

const isOpen = defineModel<boolean>({ required: true });

const inputVoteId = ref<number>();

const { isLoggedIn } = useLoginState();

const isLoading = ref(false);

async function joinVote() {
  isLoading.value = true;
  const voteData = await getVoteMeta(inputVoteId.value ?? 0);
  if (!voteData) {
    isLoading.value = false;
    return;
  }

  if (voteData.isClosed) {
    navigateTo(`/results/${inputVoteId.value}`);
    toast.info(infoMessages.voteAlreadyClosed);
  } else if (voteData.hasStarted || !isLoggedIn.value) {
    navigateTo(`/watch/${inputVoteId.value}`);
    if (!voteData.hasStarted && !isLoggedIn) toast.info(infoMessages.mustBeLoggedIn);
  } else {
    navigateTo(`/vote/${inputVoteId.value}`);
  }
  isLoading.value = false;
}
</script>

<template>
  <ExpandableCard
    v-model="isOpen"
    title="Abstimmung beitreten/ansehen"
  >
    <div>
      <label for="idInput">Abstimmungs-ID (Zahl):</label>
      <form @submit.prevent="joinVote">
        <fieldset role="group">
          <input
            v-model="inputVoteId"
            autocomplete="off"
            id="idInput"
            type="number"
          />
          <button
            :aria-busy="isLoading"
            :disabled="(inputVoteId ?? 0) < 1 || isLoading"
          >
            Beitreten
          </button>
        </fieldset>
      </form>
    </div>
  </ExpandableCard>
</template>
