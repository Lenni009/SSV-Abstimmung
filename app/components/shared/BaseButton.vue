<script setup lang="ts">
interface Props {
  backgroundColor?: string;
}

withDefaults(defineProps<Props>(), {
  backgroundColor: 'var(--pico-primary)',
});
</script>

<template>
  <button class="outline base-button">
    <slot></slot>
  </button>
</template>

<style scoped>
.base-button {
  --size: 1rem;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: sans-serif;
  color: v-bind(backgroundColor);
  border-color: v-bind(backgroundColor);
  height: var(--size);
  width: var(--size);
  padding: var(--size);
  box-shadow: none;

  &:hover,
  &:focus,
  &:focus-visible {
    color: white;
    background-color: v-bind(backgroundColor);
  }
}
</style>
