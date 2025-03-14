<script setup lang="ts">
import type { VoteResults } from '@/shared/types/results';
import BarChart from './BarChart.vue';
import PieChart from './PieChart.vue';
import { computed } from 'vue';
import { amountOfValidVotes } from '@/shared/variables/vote';

const props = defineProps<VoteResults>();

const isPersonVote = computed(() => props.isPersonVote);
const possibleVotes = computed(() => props.presentPeople.length * amountOfValidVotes);
</script>

<template>
  <article>
    <h3>Diagramme</h3>
    <div class="chart-container">
      <BarChart
        :is-person-vote
        :possible-votes
        :vote-numbers
      />
      <PieChart
        :is-person-vote
        :possible-votes
        :vote-numbers
      />
    </div>
  </article>
</template>

<style scoped>
.chart-container {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
