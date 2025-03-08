<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const autoAbstainAmount = computed(() => props.autoAbstainAmount);
</script>

<template>
  <article class="section-wrapper">
    <h3>Ergebnis Übersicht</h3>
    <div class="overflow-auto">
      <table class="striped">
        <thead>
          <tr>
            <th>{{ isPersonVote ? 'Name' : 'Option' }}</th>
            <th>Stimmen</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(votes, option) in voteNumbers"
            :key="option"
          >
            <td>{{ option }}</td>
            <td>{{ votes }}</td>
          </tr>
          <tr v-if="!isPersonVote">
            <td>Davon automatische Enthaltungen (nicht abgestimmt)</td>
            <td>{{ autoAbstainAmount }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </article>
</template>

<style scoped>
.result-list {
  display: flex;
  gap: 1rem;
}
</style>
