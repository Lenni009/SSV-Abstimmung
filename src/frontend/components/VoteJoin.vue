<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../composables/useAuthState';
import { getVoteData } from '../helpers/api';
import { useToast } from 'vue-toastification';
import { errorMessages, infoMessages } from '../variables/toastMessages';

const router = useRouter();
const toast = useToast();

const inputVoteId = ref('');

const { isLoggedIn } = useAuthState();

const isLoading = ref(false);

async function joinVote() {
  isLoading.value = true;
  try {
    const { voteData } = await getVoteData(inputVoteId.value);
    if (!voteData.title) {
      toast.error(errorMessages.voteDoesntExist);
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
  } catch (e) {
    console.error(e);
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <article>
    <h2>Abstimmung beitreten/ansehen:</h2>
    <label for="idInput">Abstimmungs-ID:</label>
    <form @submit.prevent="joinVote">
      <fieldset role="group">
        <input
          v-model.trim="inputVoteId"
          id="idInput"
          type="text"
        />
        <button
          :aria-busy="isLoading"
          :disabled="!inputVoteId"
        >
          Beitreten
        </button>
      </fieldset>
    </form>
  </article>
</template>
