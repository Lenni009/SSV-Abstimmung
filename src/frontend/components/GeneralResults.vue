<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/contracts';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const isPersonVote = computed(() => Object.keys(props.results)[0] !== 'isAgree');

const getResultNumber = (resultProperty: string[] | number) =>
  typeof resultProperty === 'number' ? resultProperty : resultProperty.length;

const sortedList = computed(() => {
  if (!isPersonVote.value) return;
  const entries = Object.entries(props.results);
  const statResults = entries.map<[string, number]>(([person, votes]) => [person, getResultNumber(votes)]);
  const sortedResults = statResults.toSorted((a, b) => b[1] - a[1]);
  return sortedResults;
});
</script>

<template>
  <section>
    <template v-if="isPersonVote">
      <table class="striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Stimmen</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="[person, votes] in sortedList">
            <td>{{ person }}</td>
            <td>{{ votes }}</td>
          </tr>
        </tbody>
      </table>
    </template>

    <template v-else>
      <div class="result-list">
        <!-- TODO: When exactly has something won? It would be nice to mark the winner somehow -->
        <p>Ja: {{ getResultNumber(props.results.isAgree) }}</p>
        <p>Nein: {{ getResultNumber(props.results.isDisgree) }}</p>
        <p>Enthaltung: {{ getResultNumber(props.results.isAbstention) }}</p>
      </div>
    </template>
  </section>
</template>

<style scoped>
.result-list {
  display: flex;
  gap: 1rem;
}
</style>
