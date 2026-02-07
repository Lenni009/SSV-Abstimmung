const pluginOptions = {
  plugins: {
    legend: {
      position: 'bottom',
    },
  },
} as const;

export const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  aspectRatio: 2,
  ...pluginOptions,
} as const;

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
} as const;

export const chartColours = {
  blue: 'hsl(195, 80%, 40%)',
  red: 'hsl(0, 65%, 50%)',
  green: 'hsl(120, 60%, 40%)',
  grey: 'hsl(0, 0%, 50%)',
} as const;

export const normalVoteChartColours = [chartColours.green, chartColours.red, chartColours.grey] as const;
export const singlePersonChartColours = [chartColours.blue, chartColours.grey] as const;
