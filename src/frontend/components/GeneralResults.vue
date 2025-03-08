<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const autoAbstainAmount = computed(() => props.autoAbstainAmount);
</script>

<template>
  <article class="section-wrapper">
    <h3>Übersicht</h3>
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
          <tr v-if="!isPersonVote && autoAbstainAmount">
            <td>Davon automatische Enthaltungen (nicht abgestimmt)</td>
            <td>{{ autoAbstainAmount }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p
      v-if="isPersonVote && autoAbstainAmount"
      class="auto-abstain-amount"
    >
      Automatische Enthaltungen (nicht abgestimmt): {{ autoAbstainAmount }}
    </p>
  </article>
</template>

<style scoped>
.auto-abstain-amount {
  margin-block: 0.5rem 0;
}
</style>
