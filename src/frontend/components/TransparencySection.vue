<script setup lang="ts">
defineProps<{
  title: string;
}>();
</script>

<template>
  <section>
    <details>
      <summary
        class="outline secondary"
        role="button"
      >
        <h3 class="m-0">{{ title }}</h3>
      </summary>
      <slot></slot>
    </details>
  </section>
</template>

<style scoped>
details > :not(summary) {
  margin-inline: 1rem;
}

summary h3 {
  display: inline;
  font-weight: 600;
  font-size: 1.25rem;
}
</style>
