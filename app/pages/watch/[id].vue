<script setup lang="ts">
import { useVoteId } from '@/composables/useVoteId';
import { getUserVoteData, getVoteNumbers, getVoteMeta } from '@/utils/api';
import { webSocketMessages } from '#shared/variables/websocket';
import { getWebSocketUrl } from '@/utils/websocket';
import { useToast } from 'vue-toastification';
import { errorMessages, infoMessages } from '@/variables/toastMessages';
import VoteSharing from '@/components/shared/VoteSharing.vue';
import LoadingPanel from '@/components/shared/LoadingPanel.vue';

definePageMeta({
  middleware: ['goto-results-after-end'],
});

const toast = useToast();

const customLinkModal = useTemplateRef('custom-link-modal');

const openModal = () => customLinkModal.value?.showModal();
const closeModal = () => customLinkModal.value?.close();

const { voteId } = useVoteId();
const { loggedIn: isLoggedIn } = useUserSession();
const currentRoute = computed(() => globalThis?.location?.href);
const isLoading = ref(false);

const { data: userVoteData, refresh: refreshUserVoteData } = await getUserVoteData(voteId.value, { immediate: false });
const isVoteCreator = computed(() => userVoteData?.value?.isCreator ?? false);
const isVoteRecorded = computed(() => userVoteData?.value?.hasVoted ?? false);

const { data: voteNumbers, refresh: refreshVoteNumbers } = await getVoteNumbers(voteId.value, { immediate: false });
const amountOfPeopleNotVoted = computed(() => voteNumbers.value?.notVoted);
const amountOfPeopleVoted = computed(() => voteNumbers.value?.voted);

const { data: voteMeta, refresh: refreshVoteMeta } = await getVoteMeta(voteId.value);
const voteHasStarted = computed<boolean>(() => voteMeta.value?.hasStarted ?? false);
const voteIsClosed = computed<boolean>(() => voteMeta.value?.isClosed ?? false);

watchEffect(() => {
  if (isLoggedIn.value) refreshUserVoteData();
});

watchEffect(() => {
  if (voteHasStarted.value && !voteIsClosed.value) refreshVoteNumbers();
});

watchEffect(async () => {
  if (voteIsClosed.value) await goToResults();
});

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: () => {
    refreshVoteMeta();
    refreshVoteNumbers();
  },
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) refreshVoteMeta();
    if (data === webSocketMessages.vote && voteMeta.value?.hasStarted) refreshVoteNumbers();
  },
});

watchEffect(async () => {
  // amountOfPeopleNotVoted is initially undefined, so this must be compared to 0
  // the toast should only be displayed for the creator and only on auto-ending (not button press)
  if (amountOfPeopleNotVoted.value === 0 && isVoteCreator.value) {
    toast.info(infoMessages.closingVote);
    await endVote();
  }
});

async function endVote() {
  if (!isVoteCreator.value) return;
  isLoading.value = true;
  try {
    await $fetch(`/api/close/${voteId.value}`, {
      method: 'PATCH',
    });
    await refreshVoteMeta(); // refreshing data so the middleware doesn't use a badly cached response

    send(webSocketMessages.end);
    await goToResults();
  } catch {
    toast.error(errorMessages.voteCloseFailed);
  }
  isLoading.value = false;
}

async function goToResults() {
  await navigateTo(`/results/${voteId.value}`, { replace: true });
}
</script>

<template>
  <main class="page-wrapper">
    <article v-if="isVoteRecorded">
      <h2>Hinweis</h2>
      <p>Deine Stimme wurde erfolgreich eingetragen!</p>
      <p>Die Abstimmung läuft noch, das Ergebnis wird am Ende automatisch angezeigt.</p>
    </article>

    <LoadingPanel v-if="isLoading || !voteMeta" />

    <article v-else-if="!voteHasStarted">
      <p>Die Abstimmung startet bald.</p>
    </article>

    <div
      v-else
      class="vote-controls"
    >
      <article>
        <h2>Abstimmung läuft</h2>

        <p>
          <span class="text-bold">{{ amountOfPeopleVoted ?? '?' }}</span>
          Person{{ amountOfPeopleVoted === 1 ? ' hat' : 'en haben' }}
          abgestimmt.
        </p>
        <p>
          <span class="text-bold">{{ amountOfPeopleNotVoted ?? '?' }}</span>
          Person{{ amountOfPeopleNotVoted === 1 ? ' hat' : 'en haben' }}
          nicht abgestimmt.
        </p>

        <template v-if="isVoteCreator">
          <button @click="openModal">Abstimmung beenden</button>

          <dialog
            ref="custom-link-modal"
            @click.self="closeModal"
          >
            <article>
              <header>
                <button
                  aria-label="Schließen"
                  class="close"
                  form="confirm-close-form"
                ></button>
                <p class="text-bold">Abstimmung vorzeitig beenden?</p>
              </header>
              <div>
                <p>
                  <span class="text-bold">{{ amountOfPeopleNotVoted }}</span> Person{{
                    amountOfPeopleNotVoted === 1 ? ' hat' : 'en haben'
                  }}
                  noch nicht abgestimmt.
                </p>
                <p>Nicht abgegebene Stimmen werden als "Enthaltung" eingetragen.</p>
                <p>Willst du die Abstimmung wirklich vorzeitig beenden?</p>
              </div>
              <footer>
                <form
                  class="confirm-options"
                  id="confirm-close-form"
                  method="dialog"
                >
                  <button @click="endVote">Ja</button>
                  <button class="secondary">Nein</button>
                </form>
              </footer>
            </article>
          </dialog>
        </template>
      </article>

      <VoteSharing
        v-if="isVoteCreator"
        :url="currentRoute"
        title="Abstimmung verfolgen"
      />
    </div>
  </main>
</template>

<style scoped>
.page-wrapper {
  display: flex;
  flex-direction: column;

  .vote-controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0 1rem;

    & > * {
      flex: 1;
    }
  }
}

.confirm-options {
  display: flex;
  gap: 0.5rem;
}
</style>
