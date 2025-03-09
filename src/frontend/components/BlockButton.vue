<template>
  <button class="outline block-button">✖</button>
</template>

<style scoped>
.block-button {
  --size: 1rem;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: sans-serif;
  color: red;
  border-color: red;
  height: var(--size);
  width: var(--size);
  padding-block: var(--size);
  box-shadow: none;

  &:hover,
  &:focus,
  &:focus-visible {
    color: white;
    background-color: red;
  }
}
</style>
