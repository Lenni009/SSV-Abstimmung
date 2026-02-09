<script setup lang="ts">
import { Pie } from 'vue-chartjs';
import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from 'chart.js';
import type { ChartData } from 'chart.js';
import { computed } from 'vue';
import { chartOptions, normalVoteChartColours, singlePersonChartColours } from '@/variables/chart';
import { getChartColours } from '../../utils/colours';
import ChartWrapper from './ChartWrapper.vue';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, ArcElement);

const props = defineProps<{
  voteNumbers: Record<string, number>;
  isPersonVote: boolean;
  possibleVotes: number;
}>();

const votingOptions = computed(() => Object.keys(props.voteNumbers));
const isSinglePersonVote = computed(() => votingOptions.value.length === 1);

const chartColours = computed(() => {
  if (isSinglePersonVote.value) return singlePersonChartColours;
  if (props.isPersonVote) return getChartColours(votingOptions.value.length);
  return normalVoteChartColours;
});
const chartNumbers = computed(() => {
  const actualVotes = Object.values(props.voteNumbers);
  if (isSinglePersonVote.value) return [...actualVotes, props.possibleVotes - (actualVotes?.[0] ?? 0)];
  return actualVotes;
});

const chartData = computed<ChartData<'pie', number[], unknown>>(() => ({
  labels: votingOptions.value,
  datasets: [
    {
      label: 'Stimmen',
      backgroundColor: chartColours.value,
      data: chartNumbers.value,
    },
  ],
}));
</script>

<template>
  <ChartWrapper>
    <Pie
      :data="chartData"
      :options="chartOptions"
      class="pie-chart"
    />
  </ChartWrapper>
</template>

<style scoped>
.pie-chart {
  margin-inline: auto;
  width: 100%;
}
</style>
