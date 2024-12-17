<script setup lang="ts">
import type { VoteCreationRequest } from '@/shared/types/contracts';
import { computed, ref } from 'vue';
import { createVote } from '../helpers/api';
import { useFocus } from '@vueuse/core';

const voteTitle = ref('');

const emit = defineEmits<{
  create: [id: number]; // named tuple syntax
}>();

const board = ref('');

const availableBoards = ref(new Set(['StuRa', 'FSR AS', 'FSR Bau', 'FSR DIT', 'FSR IM', 'FSR ING', 'FSR WW']));

// TODO: implement a DB query in the backend so we can get a list of previously used boards
// onMounted(async () => {
//   const boardsInDb: string[] = await getStoredBoards();
//   const boardSet = new Set(boardsInDb);
//   const unionBoard = availableBoards.value.union(boardSet);
//   availableBoards.value = unionBoard;
// });

const boardInput = ref<HTMLInputElement | null>(null);
const { focused: isBoardInputFocused } = useFocus(boardInput);

const boards = computed(() =>
  !availableBoards.value.has(board.value) && isBoardInputFocused.value
    ? Array.from(availableBoards.value).filter((item) => item.toLowerCase().includes(board.value.toLowerCase()))
    : []
);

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
  emit('create', generatedVoteId);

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

const selectBoard = (selectedBoard: string) => (board.value = selectedBoard);

function highlightItem(e: KeyboardEvent) {
  const pressedKey = e.key;
  const directionToMove = pressedKey === 'ArrowUp' ? -1 : 1;
  highlightedItem.value += directionToMove;
  if (highlightedItem.value < 1) {
    highlightedItem.value = boards.value.length;
  } else if (highlightedItem.value > boards.value.length) {
    highlightedItem.value = 1;
  }
}

function selectItem() {
  const activeBoard = boards.value[highlightedItem.value - 1];
  selectBoard(activeBoard);
}

// using 1-based indexing and reserve the 0 as "nothing selected" to avoid type errors and simplify code
const highlightedItem = ref(0);
</script>

<template>
  <article class="vote-creator-wrapper">
    <h2>Abstimmung erstellen</h2>
    <label for="titleInput">Titel:</label>
    <input
      v-model="voteTitle"
      id="titleInput"
      type="text"
    />

    <label for="board">Gremium:</label>
    <input
      v-model="board"
      class="board-input"
      id="board"
      placeholder="StuRa, FSR <fak>"
      ref="boardInput"
      type="text"
      @blur="highlightedItem = 0"
      @keydown.down.up="(e) => highlightItem(e)"
      @keydown.enter="selectItem"
    />

    <Transition>
      <table
        v-if="boards.length"
        class="combobox-suggestions striped"
      >
        <tbody>
          <tr
            v-for="(board, index) in boards"
            @click="selectBoard(board)"
          >
            <td
              :class="{ 'active-option': index === highlightedItem - 1 }"
              class="board-option"
            >
              {{ board }}
            </td>
          </tr>
        </tbody>
      </table>
    </Transition>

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
            v-model="personToAdd"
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

.board-input {
  position: relative;
  z-index: 5;
  margin-block-end: 0;
}

.combobox-suggestions {
  position: absolute;
  display: grid;
  overflow: hidden;
  background-color: var(--pico-background-color) !important;
  z-index: 2;
  margin: 0;

  .board-option {
    width: 100cqw;
    cursor: pointer;

    &.active-option,
    &:hover,
    &:focus,
    &:active {
      background-color: rgba(from var(--pico-table-row-stripped-background-color) r g b / 0.25);
    }
  }
}

.v-enter-active,
.v-leave-active {
  transition: all var(--pico-transition);
}

.v-enter-from,
.v-leave-to {
  grid-template-rows: 0fr !important;
  opacity: 0;
  scale: 1 0.9;
  translate: 0 -30px;
}

.v-enter-from {
  margin-block-end: calc(var(--pico-block-spacing-vertical) * -2);
}
</style>
