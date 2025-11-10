<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, useTemplateRef, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import { useVoteId } from '../composables/useVoteId';
import { client, getUserVoteData, getVoteNumbers, getVoteMeta } from '../utils/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '#shared/variables/websocket';
import { getWebSocketUrl } from '../utils/websocket';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';
import VoteSharing from '../components/shared/VoteSharing.vue';
import ErrorNotFoundType from './ErrorNotFound.vue';
import LoadingPanel from '../components/shared/LoadingPanel.vue';

const router = useRouter();
const toast = useToast();

const { voteId } = useVoteId();
const currentRoute = computed(() => window.location.href);

const isVoteCreator = ref(false);
const isVoteRecorded = ref(false);
const voteHasStarted = ref(false);
const voteIsClosed = ref(false);

const isLoading = ref(true);
const notFound = ref(false);

onMounted(async () => {
  const userVoteData = await getUserVoteData(voteId.value);
  notFound.value = !userVoteData;
  if (!userVoteData) return;
  const { hasVoted, isCreator } = userVoteData;
  isVoteCreator.value = isCreator;
  isVoteRecorded.value = hasVoted;
});

const amountOfPeopleNotVoted = ref<number>();
const amountOfPeopleVoted = ref<number>();

async function assignVoteNumbers() {
  const voteNumbers = await getVoteNumbers(voteId.value);
  if (!voteNumbers) return;
  const { voted, notVoted } = voteNumbers;
  amountOfPeopleVoted.value = voted;
  amountOfPeopleNotVoted.value = notVoted;
}

async function assignVoteMeta() {
  const voteMeta = await getVoteMeta(voteId.value);
  if (!voteMeta) return;
  const { hasStarted, isClosed } = voteMeta;
  voteHasStarted.value ||= hasStarted;
  voteIsClosed.value ||= isClosed;
  isLoading.value = false;
}

watchEffect(() => {
  if (voteHasStarted.value && !voteIsClosed.value) assignVoteNumbers();
});

watchEffect(() => {
  if (voteIsClosed.value) goToResults();
});

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
    responseMessage: webSocketMessages.heartBeatResponse,
  },
  onConnected: assignVoteMeta,
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.start || data === webSocketMessages.end) assignVoteMeta();
    if (data === webSocketMessages.vote) assignVoteNumbers();
  },
});

watchEffect(() => {
  if (amountOfPeopleNotVoted.value === 0) endVote(); // is initially undefined, so this must be compared to 0
});

const customLinkModal = useTemplateRef('custom-link-modal');

const openModal = () => customLinkModal.value?.showModal();
const closeModal = () => customLinkModal.value?.close();

async function endVote() {
  if (!isVoteCreator.value) return;
  isLoading.value = true;
  const data = await $fetch(`/api/close/${voteId.value}`, {
    method: 'PATCH',
  });

  if (!data) {
    toast.error(errorMessages.onlyCreatorCanClose);
    isLoading.value = false;
    return;
  }

  send(webSocketMessages.end);
  goToResults();
}

function goToResults() {
  navigateTo(`/results/${voteId.value}`, { replace: true });
}

const ErrorNotFound = defineAsyncComponent<typeof ErrorNotFoundType>({
  loader: () => import('./ErrorNotFound.vue'),
  loadingComponent: LoadingPanel,
});
</script>

<template>
  <ErrorNotFound v-if="notFound" />

  <main
    v-else
    class="page-wrapper"
  >
    <article v-if="isVoteRecorded">
      <h2>Hinweis</h2>
      <p>Deine Stimme wurde erfolgreich eingetragen!</p>
      <p>Die Abstimmung läuft noch, das Ergebnis wird am Ende automatisch angezeigt.</p>
    </article>

    <LoadingPanel v-if="isLoading" />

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
