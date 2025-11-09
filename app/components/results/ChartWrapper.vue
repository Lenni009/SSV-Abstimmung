<template>
  <div class="chart-wrapper">
    <slot></slot>
  </div>
</template>

<style scoped>
.chart-wrapper {
  position: relative;
  container-type: inline-size;
  flex: 1;
  max-width: 100%;
  min-width: 250px;
}
</style>
