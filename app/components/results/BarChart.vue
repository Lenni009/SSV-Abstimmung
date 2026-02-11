<script setup lang="ts">
import type { ChartData, ChartDataset } from 'chart.js';
import { barChartOptions, chartColours, normalVoteChartColours } from '@/variables/chart';
import { Bar } from 'vue-chartjs';
import ChartWrapper from './ChartWrapper.vue';
import { computed } from 'vue';

const props = defineProps<{
  voteNumbers: Record<string, number>;
  isPersonVote: boolean;
  possibleVotes: number;
}>();

const votingOptions = computed(() => Object.keys(props.voteNumbers));
const isSinglePersonVote = computed(() => votingOptions.value.length === 1);
const actualVotes = computed(() => props.voteNumbers[votingOptions.value[0] ?? -1] ?? 0);
const colouredOptions = computed(() => {
  if (props.isPersonVote) return chartColours.blue;
  return normalVoteChartColours;
});

const chartData = computed<ChartData<'bar', number[]>>(() => {
  const datasets: ChartDataset<'bar', number[]>[] = [
    {
      label: 'Stimmen',
      backgroundColor: colouredOptions.value,
      data: Object.values(props.voteNumbers),
    },
  ];

  if (isSinglePersonVote.value) {
    datasets.push({
      backgroundColor: chartColours.grey,
      data: [props.possibleVotes - actualVotes.value],
    });
  }

  return {
    labels: votingOptions.value,
    datasets,
  };
});
</script>

<template>
  <ChartWrapper>
    <Bar
      :data="chartData"
      :options="barChartOptions"
    />
  </ChartWrapper>
</template>
