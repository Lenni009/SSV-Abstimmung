<script setup lang="ts">
import type { VoteCreationRequest } from '@/shared/types/vote';
import { computed, ref } from 'vue';
import { createVote } from '../../helpers/api';
import BoardInput from './BoardInput.vue';
import { useRouter } from 'vue-router';
import { useAuthState } from '../../composables/useAuthState';
import BlockButton from '../shared/BlockButton.vue';
import { autoAnimateOptions } from '../../variables/animate';
import { vAutoAnimate } from '@formkit/auto-animate';
import { amountOfValidVotes } from '@/shared/variables/vote';
import { useToggle } from '@vueuse/core';
import toggleExpandIconPath from '@/frontend/assets/expand.svg';

const router = useRouter();

const isOpen = defineModel<boolean>();
const toggleOpen = useToggle(isOpen);

const { isLoggedIn } = useAuthState();
const isLoading = ref(false);

const voteTitle = ref('');
const voteDescription = ref('');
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
  isLoading.value = true;
  const voteData: VoteCreationRequest = {
    title: voteTitle.value,
    description: voteDescription.value,
    board: board.value,
    isSecret: isSecret.value,
    isPersonVote: isPersonVote.value,
    candidates: isPersonVote.value ? peopleToVote.value : [],
  };
  const createVoteResponse = await createVote(voteData);
  if (!createVoteResponse) {
    isLoading.value = false;
    return;
  }
  const { voteId } = createVoteResponse;
  router.push(`/create/${voteId}`);
}

const expandIconTitle = computed(() => (isOpen.value ? 'Schließen' : 'Öffnen'));
</script>

<template>
  <article v-auto-animate="autoAnimateOptions">
    <div
      :class="{ 'margin-header': isOpen }"
      class="card-header"
      @click="toggleOpen()"
    >
      <h2>Abstimmung erstellen</h2>
      <img
        :alt="expandIconTitle"
        :class="{ rotate: isOpen }"
        :src="toggleExpandIconPath"
        :title="expandIconTitle"
      />
    </div>
    <div v-if="isOpen">
      <div>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Voluptas quas, rem, quo praesentium doloremque amet
        nemo ipsam modi asperiores, porro dolores illum nihil dolorem corporis fugit minima maxime repudiandae
        consequatur?
      </div>
    </div>

    <!-- <div
      v-else
      @click="toggleOpen()"
    >
      Content if closed &rarr;
    </div> -->
  </article>
  <!--
  <div v-auto-animate="autoAnimateOptions">
    <article
      v-if="isLoggedIn"
      class="vote-creator-wrapper"
    >
      <h2>Abstimmung erstellen</h2>
      <label for="titleInput">Titel:</label>
      <input
        v-model="voteTitle"
        autocomplete="off"
        id="titleInput"
        type="text"
      />

      <label for="descInput">Beschreibung:</label>
      <textarea
        v-model="voteDescription"
        autocomplete="off"
        id="descInput"
      />

      <BoardInput @input="(newBoard) => (board = newBoard)" />

      <div class="advanced-controls">
        <div>
          <label>
            <input
              v-model="isPersonVote"
              type="checkbox"
            />
            <span>Personenwahl ({{ amountOfValidVotes }} Stimmen)</span>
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
          :aria-busy="isLoading"
          :disabled="!board || !voteTitle || isLoading"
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
              v-model.trim="personToAdd"
              autocomplete="off"
              id="personAddInput"
              type="text"
            />
            <button :disabled="!personToAdd">+</button>
          </fieldset>
        </form>

        <template v-if="peopleToVote.length">
          <div>Personen zur Wahl:</div>

          <div class="candidates-list">
            <div
              v-for="(person, index) in peopleToVote"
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
    </article>

    <article v-else>
      <h2>Hinweis</h2>
      <p>Bitte melde dich an, um Abstimmungen zu erstellen oder an Abstimmungen teilzunehmen.</p>
      <p>Ohne Anmeldung kannst du trotzdem noch zuschauen und die Ergebnisse einsehen.</p>
    </article>
  </div> -->
</template>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;

  &.margin-header {
    margin-block-end: 1rem;
  }

  h2 {
    margin: 0;
  }

  img {
    cursor: pointer;
    transition: rotate var(--pico-transition);

    &:not(.rotate) {
      rotate: -90deg;
    }
  }
}

[data-theme='dark'] img {
  filter: invert(100);
}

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
}
</style>
