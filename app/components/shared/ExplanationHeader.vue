<template>
  <div class="explanation-heading-wrapper">
    <slot></slot>
  </div>
</template>

<style scoped>
.explanation-heading-wrapper {
  display: flex;
  gap: 1rem;
  margin-block-end: var(--pico-typography-spacing-vertical);

  & > * {
    margin: 0;
  }
}
</style>
