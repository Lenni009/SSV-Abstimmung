<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../../composables/useAuthState';
import { getVoteMeta } from '../../helpers/api';
import { useToast } from 'vue-toastification';
import { infoMessages } from '../../variables/toastMessages';
import ExpandHeader from './ExpandHeader.vue';
import { vAutoAnimate } from '@formkit/auto-animate';
import { autoAnimateOptions } from '../../variables/animate';

const router = useRouter();
const toast = useToast();

const isOpen = defineModel<boolean>({ required: true });

const inputVoteId = ref<number>();

const { isLoggedIn } = useAuthState();

const isLoading = ref(false);

async function joinVote() {
  isLoading.value = true;
  const voteData = await getVoteMeta(inputVoteId.value ?? 0);
  if (!voteData) {
    isLoading.value = false;
    return;
  }

  if (voteData.isClosed) {
    router.push(`/results/${inputVoteId.value}`);
    toast.info(infoMessages.voteAlreadyClosed);
  } else if (voteData.hasStarted || !isLoggedIn.value) {
    router.push(`/watch/${inputVoteId.value}`);
    if (!voteData.hasStarted && !isLoggedIn) toast.info(infoMessages.mustBeLoggedIn);
  } else {
    router.push(`/vote/${inputVoteId.value}`);
  }
  isLoading.value = false;
}
</script>

<template>
  <article v-auto-animate="autoAnimateOptions">
    <ExpandHeader
      v-model="isOpen"
      title="Abstimmung beitreten/ansehen"
    />
    <div v-if="isOpen">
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
  </article>
</template>
