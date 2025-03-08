<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import BarChart from './BarChart.vue';
import PieChart from './PieChart.vue';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const isPersonVote = computed(() => props.isPersonVote);
</script>

<template>
  <article>
    <h3>Diagramme</h3>
    <div class="chart-container">
      <BarChart
        :is-person-vote
        :vote-numbers
      />
      <PieChart
        :is-person-vote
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
