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
  blue: 'oklch(60% 60% 210)',
  red: 'oklch(60% 60% 40)',
  green: 'oklch(60% 60% 140)',
  grey: 'oklch(60% 0% 0)',
} as const;

export const normalVoteChartColours = [chartColours.green, chartColours.red, chartColours.grey] as const;
export const singlePersonChartColours = [chartColours.blue, chartColours.grey] as const;
