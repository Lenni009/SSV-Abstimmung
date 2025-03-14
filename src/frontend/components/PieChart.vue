<script setup lang="ts">
import { Pie } from 'vue-chartjs';
import { Chart as ChartJS, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement } from 'chart.js';
import { computed } from 'vue';
import { chartOptions, normalVoteChartColours, singlePersonChartColours } from '@/frontend/variables/chart';
import { getRandomColour } from '../helpers/colours';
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
  if (props.isPersonVote) return votingOptions.value.map(getRandomColour);
  return normalVoteChartColours;
});
const chartLabels = computed(() => {
  if (isSinglePersonVote.value) return [...votingOptions.value, 'Mögliche Stimmen'];
  return votingOptions.value;
});
const chartNumbers = computed(() => {
  const actualVotes = Object.values(props.voteNumbers);
  if (isSinglePersonVote.value) return [...actualVotes, props.possibleVotes - actualVotes[0]];
  return actualVotes;
});

const chartData = computed(() => ({
  labels: chartLabels.value,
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
