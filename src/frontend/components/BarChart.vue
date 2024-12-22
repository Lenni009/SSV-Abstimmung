<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';
import { computed } from 'vue';
import { chartColours, barChartOptions } from '@/frontend/variables/chart';
import ChartWrapper from './ChartWrapper.vue';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const props = defineProps<{
  voteNumbers: Record<string, number>;
  isPersonVote: boolean;
}>();

const votingOptions = computed(() => Object.keys(props.voteNumbers));
const colouredOptions = computed(() => {
  if (!props.isPersonVote) {
    return [chartColours.green, chartColours.red, chartColours.grey];
  } else {
    return chartColours.blue;
  }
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
    <Bar
      :data="chartData"
      :options="barChartOptions"
    />
  </ChartWrapper>
</template>
