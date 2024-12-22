export const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 2,
};

export const barChartOptions = {
  ...chartOptions,
  scales: {
    y: {
      ticks: {
        stepSize: 1,
      },
    },
  },
  plugins: {
    legend: false,
  },
};

export const chartColours = {
  blue: '#1095C1',
  red: '#e85123',
  green: '#1A8F1A',
  grey: '#888',
} as const;
