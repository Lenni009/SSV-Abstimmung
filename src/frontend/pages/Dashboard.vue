<script setup lang="ts">
import { computed, ref } from 'vue';
import { createVote } from '@/frontend/helpers/api';
import type { VoteCreationRequest } from '@/shared/types/contracts';
import QrcodeVue from 'qrcode.vue';

const listOfVotes = ref<string[]>([]);
const voteTitle = ref('');

const voteId = ref(0);
const voteUrl = computed(() => `${window.location.origin}/vote?id=${voteId.value}`);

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
    title: voteTitle.value,
    isSecret: isSecret.value,
  };
  if (isPersonVote.value) voteData.options = peopleToVote.value;
  // handshake with the server
  const generatedVoteId = await createVote(voteData);
  voteId.value = generatedVoteId;

  // establish websocket connection
  // const { status, data, send, open, close } = useWebSocket(`${import.meta.env.VITE_API_WS_URL}/ws`, {
  //   heartbeat: true,
  // });

  // watch(data, (message: unknown) => {
  //   // do stuff I guess
  //   // voteId.value = e.data;
  //   console.log(message);
  // });
}
</script>

<template>
  <article>
    <h2>Abstimmung erstellen</h2>
    <label for="titleInput">Titel:</label>
    <input
      v-model="voteTitle"
      id="titleInput"
      type="text"
    />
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
        <div class="person-add-field">
          <input
            v-model="personToAdd"
            id="personAddInput"
            type="text"
          />
          <button
            :disabled="!personToAdd"
            @click="addPerson"
          >
            +
          </button>
        </div>
      </article>
    </div>
    <label>
      <input
        v-model="isSecret"
        type="checkbox"
      />
      <span>Geheime Abstimmung</span>
    </label>
    <button @click="requestVoteCreation">Abstimmung erstellen</button>
  </article>

  <article v-if="voteId">
    <h2>Abstimmung:</h2>
    <p>{{ voteTitle }}</p>
    <div>ID: {{ voteId }}</div>
    <div>
      <a
        :href="voteUrl"
        target="_blank"
        >{{ voteUrl }}</a
      >
      <button>Kopieren</button>
    </div>
    <div>
      <QrcodeVue
        :size="400"
        :value="voteUrl"
      />
    </div>
  </article>

  <article>
    <h2>Ergebnisse</h2>
    <!-- chart.js chart -->
  </article>
</template>

<style scoped>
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
