export const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 2,
  plugins: {
    legend: {
      position: 'bottom',
    },
  },
};

export const barChartOptions = {
  ...chartOptions,
  scales: {
    x: {
      stacked: true,
    },
    y: {
      stacked: true,
      ticks: {
        stepSize: 1,
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
  },
};

export const chartColours = {
  blue: '#1095C1',
  red: '#e85123',
  green: '#1A8F1A',
  grey: '#888',
} as const;

export const normalVoteChartColours = [chartColours.green, chartColours.red, chartColours.grey];
export const singlePersonChartColours = [chartColours.blue, chartColours.grey];
