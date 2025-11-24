<template>
  <button class="dropdown-button">
    <slot></slot>
  </button>
</template>

<style scoped>
.dropdown-button {
  all: unset;
  cursor: pointer;
  width: 100%;
  padding: calc(var(--pico-form-element-spacing-vertical) * 0.5) var(--pico-form-element-spacing-horizontal);
  margin: calc(var(--pico-form-element-spacing-vertical) * -0.5) calc(var(--pico-form-element-spacing-horizontal) * -1);
  transition: background-color var(--pico-transition);

  &:hover,
  &:active,
  &:focus,
  &:focus-visible {
    background-color: var(--pico-dropdown-hover-background-color);
  }
}
</style>
