<script setup lang="ts">
import { Pie } from 'vue-chartjs';
import { Chart as ChartJS, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement } from 'chart.js';
import { computed } from 'vue';
import { chartOptions, normalVoteChartColours } from '@/frontend/variables/chart';
import { getRandomColour } from '../helpers/colours';
import ChartWrapper from './ChartWrapper.vue';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend, ArcElement);

const props = defineProps<{
  voteNumbers: Record<string, number>;
  isPersonVote: boolean;
}>();

const votingOptions = computed(() => Object.keys(props.voteNumbers));
const colouredOptions = computed(() => {
  if (props.isPersonVote) return votingOptions.value.map(getRandomColour);
  return normalVoteChartColours;
});

const chartData = computed(() => ({
  labels: votingOptions.value,
  datasets: [
    {
      label: 'Stimmen',
      backgroundColor: colouredOptions.value,
      data: Object.values(props.voteNumbers),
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
