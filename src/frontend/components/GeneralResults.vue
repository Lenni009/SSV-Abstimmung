<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/contracts';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const isPersonVote = computed(() => props.voteType === 'person');

const autoAbstainAmount = computed(() => props.results.filter((voter) => !voter.hasVoted).length);
</script>

<template>
  <section>
    <table
      v-if="isPersonVote"
      class="striped"
    >
      <thead>
        <tr>
          <th>Name</th>
          <th>Stimmen</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(votes, person) in voteNumbers"
          :key="person"
        >
          <td>{{ person }}</td>
          <td>{{ votes }}</td>
        </tr>
      </tbody>
    </table>

    <template v-else>
      <!-- TODO: When exactly has something won? It would be nice to mark the winner somehow -->
      <div class="result-list">
        <p
          v-for="(votes, option) in voteNumbers"
          :key="option"
        >
          {{ option }}: {{ votes }}
        </p>
        <p>Davon automatische Enthaltungen (nicht abgestimmt): {{ autoAbstainAmount }}</p>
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
