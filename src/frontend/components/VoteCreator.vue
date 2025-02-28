<script setup lang="ts">
import type { VoteCreationRequest } from '@/shared/types/contracts';
import { ref } from 'vue';
import { createVote } from '../helpers/api';
import BoardInput from './BoardInput.vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../composables/useAuthState';
import BlockButton from './BlockButton.vue';

const router = useRouter();

const { isLoggedIn } = useAuthState();
const voteTitle = ref('');
const board = ref('');

const isPersonVote = ref(false);
const isSecret = ref(false);

const personToAdd = ref('');
const peopleToVote = ref<string[]>([]);

function addPerson() {
  peopleToVote.value.push(personToAdd.value);
  personToAdd.value = '';
}

function removePerson(personIndex: number) {
  peopleToVote.value.splice(personIndex, 1);
}

async function requestVoteCreation() {
  const voteData: VoteCreationRequest = {
    isPersonVote: isPersonVote.value,
    board: board.value,
    title: voteTitle.value,
    isSecret: isSecret.value,
    candidates: isPersonVote.value ? peopleToVote.value : [],
  };
  try {
    const createVoteResponse = await createVote(voteData);
    if (!createVoteResponse) return;
    const generatedVoteId = createVoteResponse?.voteId;
    router.push(`/create/${generatedVoteId}`);
  } catch (e) {
    console.error(e);
  }
}
</script>

<template>
  <article
    v-if="isLoggedIn"
    class="vote-creator-wrapper"
  >
    <h2>Abstimmung erstellen</h2>
    <label for="titleInput">Titel:</label>
    <input
      v-model="voteTitle"
      id="titleInput"
      type="text"
    />

    <BoardInput @input="(newBoard) => (board = newBoard)" />

    <div class="advanced-controls">
      <div>
        <label>
          <input
            v-model="isPersonVote"
            type="checkbox"
          />
          <span>Personenwahl (3 Stimmen)</span>
        </label>
        <label>
          <input
            v-model="isSecret"
            type="checkbox"
          />
          <span>Geheime Abstimmung</span>
        </label>
      </div>
      <button
        :disabled="!board || !voteTitle"
        @click="requestVoteCreation"
      >
        Abstimmung erstellen
      </button>
    </div>
    <div v-if="isPersonVote">
      <div v-if="peopleToVote.length">Personen zur Wahl:</div>
      <div
        v-for="(person, index) in peopleToVote"
        class="ballot-list"
      >
        <BlockButton @click="removePerson(index)" />
        <span>{{ person }}</span>
      </div>
      <!-- FIXME: styling needs imrovement -->
      <article>
        <label for="personAddInput">Person aufstellen:</label>
        <form
          class="person-add-field"
          @submit.prevent="addPerson"
        >
          <input
            v-model.trim="personToAdd"
            id="personAddInput"
            type="text"
          />
          <button :disabled="!personToAdd">+</button>
        </form>
      </article>
    </div>
  </article>

  <article v-else>
    <h2>Hinweis</h2>
    <p>Bitte melde dich an, um Abstimmungen zu erstellen oder an Abstimmungen teilzunehmen.</p>
    <p>Ohne Anmeldung kannst du trotzdem noch zuschauen und die Ergebnisse einsehen.</p>
  </article>
</template>

<style scoped>
.vote-creator-wrapper {
  container-type: inline-size;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.person-add-field {
  display: flex;
  gap: 1rem;

  input {
    margin: 0;
  }
}

.ballot-list {
  display: flex;
  gap: 1rem;
  align-items: baseline;
}

.advanced-controls {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin-block: var(--pico-spacing);
}
</style>
