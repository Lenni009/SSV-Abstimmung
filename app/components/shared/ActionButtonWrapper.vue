<template>
  <div class="action-buttons">
    <slot></slot>
  </div>
</template>

<style scoped>
.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}
</style>
