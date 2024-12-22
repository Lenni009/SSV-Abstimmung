<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import { computed } from 'vue';
import { chartColours, barChartOptions, normalVoteChartColours } from '@/frontend/variables/chart';
import ChartWrapper from './ChartWrapper.vue';

const props = defineProps<{
  voteNumbers: Record<string, number>;
  isPersonVote: boolean;
}>();

const votingOptions = computed(() => Object.keys(props.voteNumbers));
const colouredOptions = computed(() => {
  if (props.isPersonVote) return chartColours.blue;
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
    <Bar
      :data="chartData"
      :options="barChartOptions"
    />
  </ChartWrapper>
</template>
