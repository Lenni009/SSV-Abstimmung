<script setup lang="ts">
import type { VoteCreationRequest } from '@/shared/types/contracts';
import { ref } from 'vue';
import { createVote } from '../helpers/api';
import BoardInput from './BoardInput.vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../composables/useAuthState';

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
  const { status, voteId: generatedVoteId } = await createVote(voteData);
  // TODO: Add error handling
  if (status === 'OK') router.push(`/create/${generatedVoteId}`);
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

    <label>
      <input
        type="checkbox"
        v-model="isPersonVote"
      />
      <span>Personenwahl (3 Stimmen)</span>
    </label>
    <div v-if="isPersonVote">
      <div v-if="peopleToVote.length">Personen zur Wahl:</div>
      <div
        v-for="(person, index) in peopleToVote"
        class="ballot-list"
      >
        <span>{{ person }}</span>
        <button @click="removePerson(index)">x</button>
      </div>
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
    <label>
      <input
        v-model="isSecret"
        type="checkbox"
      />
      <span>Geheime Abstimmung</span>
    </label>
    <button
      :disabled="!board || !voteTitle"
      @click="requestVoteCreation"
    >
      Abstimmung erstellen
    </button>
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
</style>
