<template>
  <button class="outline block-button">✖</button>
</template>

<style scoped>
.block-button {
  aspect-ratio: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: sans-serif;
  color: red;
  border-color: red;
  width: 1rem;
  box-shadow: none;

  &:hover,
  &:focus,
  &:focus-visible {
    color: white;
    background-color: red;
  }
}
</style>
