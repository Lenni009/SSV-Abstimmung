<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import VoteSharing from '../components/VoteSharing.vue';
import { useVoteId } from '../composables/useVoteId';
import { buildApiPath } from '../helpers/api';

const router = useRouter();

const { voteId } = useVoteId();
const currentRoute = computed(() => window.location.href);

// TODO: this should be updated dynamically with a websocket connection
const amountOfPeopleNotVoted = ref(0);
const amountOfPeopleVoted = ref(0);

// must not be watchEffect! initial state is 0, but watch doesn't trigger immediately. Next update is > 0, so if statement is false. Eventually counter goes to 0 -> if statement is true
watch(amountOfPeopleNotVoted, (newVal) => {
  if (!newVal) endVote();
});

const customLinkModal = ref<HTMLDialogElement | null>(null);

const openModal = () => customLinkModal.value?.showModal();
const closeModal = () => customLinkModal.value?.close();

async function endVote() {
  await fetch(buildApiPath('/close'), {
    method: 'POST',
    credentials: 'include',
    body: JSON.stringify({
      voteId: voteId.value,
    }),
  });
  router.push(`/results/${voteId.value}`);
}

const isVoteCreator = computed(() => true);
</script>

<template>
  <div class="page-wrapper">
    <article>
      <h2>Abstimmung läuft</h2>

      <p>
        <span class="text-bold">{{ amountOfPeopleVoted }}</span> Person{{
          amountOfPeopleVoted === 1 ? ' hat' : 'en haben'
        }}
        abgestimmt.
      </p>
      <p>
        <span class="text-bold">{{ amountOfPeopleNotVoted }}</span> Person{{
          amountOfPeopleNotVoted === 1 ? ' hat' : 'en haben'
        }}
        nicht abgestimmt.
      </p>

      <button
        v-if="isVoteCreator"
        @click="openModal"
      >
        Abstimmung beenden
      </button>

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
    </article>

    <VoteSharing
      v-if="isVoteCreator"
      :url="currentRoute"
      :vote-id
      title="Abstimmung verfolgen"
    />
  </div>
</template>

<style scoped>
.page-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  > * {
    flex: 1;
  }
}

.confirm-options {
  display: flex;
  gap: 0.5rem;
}
</style>
