<template>
  <main class="text-center">
    <hr />
    <slot></slot>
    <div class="error-links">
      <slot name="links"></slot>
    </div>
  </main>
</template>

<style scoped>
.error-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1rem;
}
</style>
