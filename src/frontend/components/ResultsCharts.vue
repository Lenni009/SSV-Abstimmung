<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/contracts';
import BarChart from './BarChart.vue';
import PieChart from './PieChart.vue';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const isPersonVote = computed(() => props.voteType === 'person');
</script>

<template>
  <section class="chart-container">
    <BarChart
      :is-person-vote
      :vote-numbers
    />
    <PieChart
      :is-person-vote
      :vote-numbers
    />
  </section>
</template>

<style scoped>
.chart-container {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
