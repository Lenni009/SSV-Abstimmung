<script setup lang="ts">
import BlockButton from '../shared/BlockButton.vue';
import BoardInput from './BoardInput.vue';
import ExpandableCard from './ExpandableCard.vue';
import Explanation from '../shared/Explanation.vue';
import type { VoteCreationRequest } from '#shared/types/vote';
import { amountOfValidVotes } from '#shared/variables/vote';
import { createVote } from '../../utils/api';
import { ref } from 'vue';

const isOpen = defineModel<boolean>({ required: true });

const { loggedIn: isLoggedIn } = useUserSession();
const isLoading = ref(false);

const titleInput = useTemplateRef('titleInput');
useFocus(titleInput, { initialValue: true });

const voteTitle = ref('');
const voteDescription = ref('');
const board = ref('');

const isPersonVote = ref(false);
const isSecret = ref(false);

const candidateToAdd = ref('');
const candidates = ref<string[]>([]);

const isCreateButtonDisabled = computed(
  () => !board.value || !voteTitle.value || isLoading.value || (isPersonVote.value && !candidates.value.length),
);

function addPerson() {
  candidates.value.push(candidateToAdd.value);
  candidateToAdd.value = '';
}

function removePerson(personIndex: number) {
  candidates.value.splice(personIndex, 1);
}

async function requestVoteCreation() {
  isLoading.value = true;
  const voteData: VoteCreationRequest = {
    title: voteTitle.value,
    description: voteDescription.value,
    board: board.value,
    isSecret: isSecret.value,
    isPersonVote: isPersonVote.value,
    candidates: isPersonVote.value ? candidates.value : [],
  };
  const createVoteResponse = await createVote(voteData);
  if (!createVoteResponse) {
    isLoading.value = false;
    return;
  }
  const { id: voteId } = createVoteResponse;
  navigateTo(`/create/${voteId}`);
}
</script>

<template>
  <ExpandableCard
    v-model="isOpen"
    title="Abstimmung erstellen"
  >
    <div
      v-if="isLoggedIn"
      class="vote-creator-wrapper"
    >
      <label for="titleInput">Titel:</label>
      <input
        v-model="voteTitle"
        autocomplete="off"
        id="titleInput"
        ref="titleInput"
        type="text"
      />

      <label for="descInput">Beschreibung (optional):</label>
      <textarea
        v-model="voteDescription"
        autocomplete="off"
        id="descInput"
      ></textarea>

      <BoardInput v-model="board" />

      <div class="advanced-controls">
        <div>
          <div class="checkbox-wrapper">
            <label>
              <input
                v-model="isPersonVote"
                type="checkbox"
              />
              <span>Personenwahl ({{ amountOfValidVotes }} Stimmen)</span>
            </label>
            <Explanation title="Personenwahl">
              <p>
                Bei einer Personenwahl können insgesamt {{ amountOfValidVotes }} Stimmen auf die aufgestellten Personen
                verteilt werden.
              </p>
              <p>Bei einer normalen Abstimmung kann nur mit Ja/Nein/Enthaltung gestimmt werden.</p>
            </Explanation>
          </div>
          <div class="checkbox-wrapper">
            <label>
              <input
                v-model="isSecret"
                type="checkbox"
              />
              <span>Geheime Abstimmung</span>
            </label>
            <Explanation title="Geheime Abstimmung">
              <p>Bei einer geheimen Abstimmung wird nicht gespeichert, welche Person wie abgestimmt hat.</p>
              <p>Es wird nur gespeichert, welche Personen an der Abstimmung teilgenommen haben.</p>
              <p>Bei normalen (nicht geheimen) Abstimmungen wird gespeichert, welche Person wie abgestimmt hat.</p>
            </Explanation>
          </div>
        </div>
        <button
          :aria-busy="isLoading"
          :disabled="isCreateButtonDisabled"
          @click="requestVoteCreation"
        >
          Abstimmung erstellen
        </button>
      </div>
      <article v-if="isPersonVote">
        <label for="personAddInput">Person aufstellen:</label>
        <form
          class="person-add-field"
          @submit.prevent="addPerson"
        >
          <fieldset role="group">
            <input
              v-model.trim="candidateToAdd"
              autocomplete="off"
              id="personAddInput"
              type="text"
            />
            <button
              :disabled="!candidateToAdd"
              title="Hinzufügen"
            >
              +
            </button>
          </fieldset>
        </form>

        <template v-if="candidates.length">
          <div>Personen zur Wahl:</div>

          <div class="candidates-list">
            <div
              v-for="(person, index) in candidates"
              class="candidate"
            >
              <BlockButton
                title="Entfernen"
                @click="removePerson(index)"
              />
              <span>{{ person }}</span>
            </div>
          </div>
        </template>
      </article>
    </div>

    <div v-else>
      <p>Bitte melde dich an, um Abstimmungen zu erstellen oder an Abstimmungen teilzunehmen.</p>
      <p>Ohne Anmeldung kannst du trotzdem noch zuschauen und die Ergebnisse einsehen.</p>
    </div>
  </ExpandableCard>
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

.candidates-list {
  margin-block-start: 0.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;

  .candidate {
    display: flex;
    gap: 1rem;
    align-items: baseline;
  }
}

.person-add-field {
  display: flex;
  gap: 1rem;

  /* target next direct sibling */
  & + * {
    margin-block-start: 0.5rem;
  }
}

.advanced-controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-block-start: var(--pico-spacing);

  & + * {
    margin-block: var(--pico-spacing) 0;
  }

  .checkbox-wrapper {
    display: flex;
    gap: 1rem;
    align-items: center;

    label + * {
      margin-block-end: 0.5rem;
    }
  }
}
</style>
