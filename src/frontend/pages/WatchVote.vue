<script setup lang="ts">
import { computed, onMounted, ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';
import VoteSharing from '../components/VoteSharing.vue';
import { useVoteId } from '../composables/useVoteId';
import { buildApiPath, requestUserVoteData, requestVoteNumbers } from '../helpers/api';
import { useWebSocket } from '@vueuse/core';
import { webSocketMessages } from '@/shared/variables/websocket';
import { getWebSocketUrl } from '../helpers/websocket';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';

const router = useRouter();
const toast = useToast();

const { voteId } = useVoteId();
const currentRoute = computed(() => window.location.href);

const isVoteCreator = ref(false);
const isVoteRecorded = ref(false);

onMounted(async () => {
  const userVoteData = await requestUserVoteData(voteId.value);
  if (!userVoteData) return;
  const { hasVoted, isCreator } = userVoteData;
  isVoteCreator.value = isCreator;
  isVoteRecorded.value = hasVoted;
});

const amountOfPeopleNotVoted = ref<number>();
const amountOfPeopleVoted = ref<number>();

async function assignVoteNumbers() {
  const voteNumbers = await requestVoteNumbers(voteId.value);
  if (!voteNumbers) return;
  const { voted, notVoted } = voteNumbers;
  amountOfPeopleVoted.value = voted;
  amountOfPeopleNotVoted.value = notVoted;
}

const { send } = useWebSocket(getWebSocketUrl(voteId.value), {
  autoReconnect: true,
  heartbeat: {
    message: webSocketMessages.heartBeatMessage,
  },
  onConnected: assignVoteNumbers,
  onMessage: (_ws, { data }) => {
    if (data === webSocketMessages.vote) assignVoteNumbers();
    if (data === webSocketMessages.end) goToResults();
  },
});

watchEffect(() => {
  if (amountOfPeopleNotVoted.value === 0) endVote(); // is initially undefined, so this must be compared to 0
});

const customLinkModal = ref<HTMLDialogElement | null>(null);

const openModal = () => customLinkModal.value?.showModal();
const closeModal = () => customLinkModal.value?.close();

async function endVote() {
  if (!isVoteCreator.value) return;
  const voteCloseResponse = await fetch(buildApiPath(`/close/${voteId.value}`), {
    method: 'PATCH',
    credentials: 'include',
  });

  switch (voteCloseResponse.statusText) {
    case 'OK':
      send(webSocketMessages.end);
      goToResults();
      break;

    case 'Unauthorized':
    case 'Forbidden':
      toast.error(errorMessages.onlyCreatorCanClose);
      break;

    default:
      toast.error(errorMessages.voteCloseFailed);
  }
}

function goToResults() {
  router.push(`/results/${voteId.value}`);
}
</script>

<template>
  <main class="page-wrapper">
    <article v-if="isVoteRecorded">
      <h2>Hinweis</h2>
      <p>Deine Stimme wurde erfolgreich eingetragen!</p>
      <p>Die Abstimmung läuft noch, das Ergebnis wird am Ende automatisch angezeigt.</p>
    </article>

    <div class="vote-controls">
      <article>
        <h2>Abstimmung läuft</h2>

        <p>
          <span class="text-bold">{{ amountOfPeopleVoted ?? '?' }}</span> Person{{
            amountOfPeopleVoted === 1 ? ' hat' : 'en haben'
          }}
          abgestimmt.
        </p>
        <p>
          <span class="text-bold">{{ amountOfPeopleNotVoted ?? '?' }}</span> Person{{
            amountOfPeopleNotVoted === 1 ? ' hat' : 'en haben'
          }}
          nicht abgestimmt.
        </p>

        <template v-if="isVoteCreator">
          <button @click="openModal">Abstimmung beenden</button>

          <dialog
            ref="customLinkModal"
            @click.self="closeModal"
          >
            <article>
              <header>
                <button
                  aria-label="Close"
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
              <form
                class="confirm-options"
                id="confirm-close-form"
                method="dialog"
              >
                <button @click="endVote">Ja</button>
                <button class="secondary">Nein</button>
              </form>
            </article>
          </dialog>
        </template>
      </article>

      <VoteSharing
        v-if="isVoteCreator"
        :url="currentRoute"
        :vote-id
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
