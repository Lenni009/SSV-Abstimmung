<script setup lang="ts">
import ExpandableCard from './ExpandableCard.vue';
import { IdNumber } from '#shared/types/id';
import { getVoteMeta } from '@/utils/api';
import { infoMessages } from '@/variables/toastMessages';
import { ref } from 'vue';
import { useToast } from 'vue-toastification';

const toast = useToast();

const isOpen = defineModel<boolean>({ required: true });
const { loggedIn: isLoggedIn } = useUserSession();

const idInput = useTemplateRef('idInput');
useFocus(idInput, { initialValue: true });

const inputVoteId = ref<number>();
const isValidVoteId = computed(() => IdNumber.safeParse(inputVoteId.value).success);

const loadingStates = reactive({
  join: false,
  watch: false,
});

const isLoading = computed(() => Object.values(loadingStates).includes(true));

type JoinMode = keyof typeof loadingStates;

async function watchVote() {
  await handleVoteFlow('watch');
}

async function joinVote() {
  await handleVoteFlow('join');
}

async function handleVoteFlow(mode: JoinMode) {
  const voteData = await handleJoin(mode);
  if (!voteData?.value) return;

  const { isClosed, hasStarted } = voteData.value;

  if (isClosed) {
    toast.info(infoMessages.voteAlreadyClosed);
    await goToResults();
  } else if (hasStarted || mode === 'watch') {
    await goToWatch();
  } else {
    await goToVote();
  }
}

async function handleJoin(mode: JoinMode) {
  loadingStates[mode] = true;
  const { data: voteData } = await getVoteMeta(inputVoteId.value ?? 0);
  if (!voteData?.value) {
    loadingStates[mode] = false;
    return;
  }
  return voteData;
}

async function handleSubmit() {
  const mode: JoinMode = isLoggedIn.value ? 'join' : 'watch';
  await handleVoteFlow(mode);
}

async function goToWatch() {
  await navigateTo(`/watch/${inputVoteId.value}`);
}

async function goToResults() {
  await navigateTo(`/results/${inputVoteId.value}`);
}

async function goToVote() {
  await navigateTo(`/vote/${inputVoteId.value}`);
}
</script>

<template>
  <ExpandableCard
    v-model="isOpen"
    title="Abstimmung beitreten/ansehen"
  >
    <div>
      <label for="idInput">Abstimmungs-ID (Zahl):</label>
      <form @submit.prevent="handleSubmit">
        <fieldset role="group">
          <input
            v-model="inputVoteId"
            autocomplete="off"
            id="idInput"
            ref="idInput"
            type="number"
          />
          <button
            v-if="isLoggedIn"
            :aria-busy="loadingStates.join"
            :disabled="!isValidVoteId || isLoading"
            @click="joinVote"
          >
            Beitreten
          </button>
          <button
            :aria-busy="loadingStates.watch"
            :class="{ secondary: isLoggedIn }"
            :disabled="!isValidVoteId || isLoading"
            @click="watchVote"
          >
            Zuschauen
          </button>
        </fieldset>
      </form>
    </div>
  </ExpandableCard>
</template>
