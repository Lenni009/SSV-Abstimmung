<script setup lang="ts">
import { useFocus } from '@vueuse/core';
import { computed, ref, watchEffect } from 'vue';

const emit = defineEmits<{
  input: [board: string];
}>();

const board = ref('');

watchEffect(() => emit('input', board.value));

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

const isBoardTableVisible = computed(() => isBoardInputFocused.value && !availableBoards.value.has(board.value));

const boards = computed(() =>
  Array.from(availableBoards.value).filter((item) => item.toLowerCase().includes(board.value.toLowerCase()))
);

const selectBoard = (selectedBoard: string) => (board.value = selectedBoard);

// using 1-based indexing and reserve the 0 as "nothing selected" to avoid type errors and simplify code
const highlightedItem = ref(0);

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
</script>

<template>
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
    @keydown.esc="isBoardInputFocused = false"
  />

  <Transition>
    <table
      v-if="isBoardTableVisible && boards.length"
      class="combobox-suggestions striped"
    >
      <tbody>
        <tr
          v-for="(board, index) in boards"
          @mousedown="selectBoard(board)"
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
</template>

<style scoped>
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
  width: 100cqw;
  border-bottom-left-radius: var(--pico-border-radius);
  border-bottom-right-radius: var(--pico-border-radius);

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
