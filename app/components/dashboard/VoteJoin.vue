<script setup lang="ts">
import { ref } from 'vue';
import { getVoteMeta } from '@/utils/api';
import { useToast } from 'vue-toastification';
import { infoMessages } from '@/variables/toastMessages';
import ExpandableCard from './ExpandableCard.vue';
import { IdNumber } from '#shared/types/id';

const toast = useToast();

const isOpen = defineModel<boolean>({ required: true });
const { loggedIn: isLoggedIn } = useUserSession();

const idInput = useTemplateRef('idInput');
useFocus(idInput, { initialValue: true });

const inputVoteId = ref<number>();
const isValidVoteId = computed(() => IdNumber.safeParse(inputVoteId.value).success);
const isLoading = ref(false);

const buttonText = computed(() => (isLoggedIn.value ? 'Abstimmen' : 'Zuschauen'));

async function joinVote() {
  isLoading.value = true;
  const { data: voteData } = await getVoteMeta(inputVoteId.value ?? 0);
  if (!voteData?.value) {
    isLoading.value = false;
    return;
  }

  if (voteData.value.isClosed) {
    navigateTo(`/await-results/${inputVoteId.value}`);
    toast.info(infoMessages.voteAlreadyClosed);
  } else if (voteData.value.hasStarted || !isLoggedIn.value) {
    navigateTo(`/watch/${inputVoteId.value}`);
    if (!voteData.value.hasStarted && !isLoggedIn) toast.info(infoMessages.mustBeLoggedIn);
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
            ref="idInput"
            type="number"
          />
          <button
            :aria-busy="isLoading"
            :disabled="!isValidVoteId || isLoading"
          >
            {{ buttonText }}
          </button>
        </fieldset>
      </form>
    </div>
  </ExpandableCard>
</template>
