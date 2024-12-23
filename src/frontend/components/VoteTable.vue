<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { availableBoards } from '../variables/boards';
import { buildApiPath } from '../helpers/api';
import { formatTimestamp } from '../helpers/time';

interface VoteObject {
  id: number;
  title: string;
  board: string;
  timestamp: number;
}

const votes = ref<VoteObject[]>([]);
const offset = ref(0);

onMounted(async () => {
  const pastVoteResponse = await fetch(buildApiPath(`/results/${offset.value}`));
  const pastVotes = await pastVoteResponse.json();
  votes.value = pastVotes;
});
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
</style>
