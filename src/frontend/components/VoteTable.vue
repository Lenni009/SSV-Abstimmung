<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue';
import { availableBoards } from '../variables/boards';
import { buildApiPath } from '../helpers/api';
import { formatTimestamp } from '../helpers/time';
import { useOffsetPagination } from '@vueuse/core';
import { pageSize } from '../variables/pagination';

interface VoteObject {
  id: number;
  title: string;
  board: string;
  timestamp: number;
  user: string;
}

const votes = ref<VoteObject[]>([]);
const totalAmountOfVotes = ref(0);

const { currentPage, pageCount, isFirstPage, isLastPage, prev, next } = useOffsetPagination({
  total: totalAmountOfVotes,
  page: 1,
  pageSize: pageSize,
});

async function getPastVotes(offset: number) {
  const pastVoteResponse = await fetch(buildApiPath(`/results/${offset}`));
  const pastVotes = await pastVoteResponse.json();
  votes.value = pastVotes.votes;
  totalAmountOfVotes.value = pastVotes.totalVotes;
}

const offset = computed(() => (currentPage.value - 1) * 10);

watchEffect(() => getPastVotes(offset.value));

onMounted(async () => {});
</script>

<template>
  <article>
    <h2>Vergangene Abstimmungen</h2>
    <div class="filter">
      <search>
        <input
          placeholder="Durchsuchen"
          type="search"
        />
      </search>
      <div class="board-select">
        <select>
          <option
            value=""
            class="text-italic"
          >
            Gremium auswählen
          </option>
          <option
            v-for="board in availableBoards"
            :value="board"
          >
            {{ board }}
          </option>
        </select>
      </div>
      <div>
        <input type="date" />
      </div>
      <label>
        <input type="checkbox" />
        <span>Meine Abstimmungen</span>
      </label>
    </div>

    <table class="striped">
      <thead>
        <tr>
          <th>Titel</th>
          <th>Gremium</th>
          <th>Datum</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="vote in votes"
          :key="vote.id"
        >
          <td>
            <RouterLink :to="`/results/${vote.id}`">{{ vote.title }}</RouterLink>
          </td>
          <td>{{ vote.board }}</td>
          <td>{{ formatTimestamp(vote.timestamp) }}</td>
        </tr>
      </tbody>
    </table>
    <div class="pagination">
      <button
        :disabled="isFirstPage"
        class="outline"
        @click="prev"
      >
        &lt;
      </button>
      <button
        v-if="!isFirstPage"
        class="outline"
        @click="prev"
      >
        {{ currentPage - 1 }}
      </button>
      <button>{{ currentPage }}</button>
      <button
        v-if="!isLastPage"
        class="outline"
        @click="next"
      >
        {{ currentPage + 1 }}
      </button>
      <button
        :disabled="isLastPage"
        class="outline"
        @click="next"
      >
        &gt;
      </button>
    </div>
    <div class="stats">
      <p>Entries: {{ totalAmountOfVotes }}</p>
      <p>Pages: {{ pageCount }}</p>
    </div>
  </article>
</template>

<style scoped>
.filter {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;

  .board-select {
    display: flex;
    flex-direction: column;
  }
}

.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;

  .outline:hover {
    background-color: var(--pico-primary-hover-background);
    color: var(--pico-primary-inverse);
    border: 1px solid transparent;
  }
}

.stats {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
}
</style>
