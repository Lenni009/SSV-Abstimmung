<script setup lang="ts">
import { useToggle } from '@vueuse/core';
import ExpandToggle from './ExpandToggle.vue';

defineProps<{
  title: string;
}>();

const isOpen = defineModel<boolean>({ required: true });
const toggleOpen = useToggle(isOpen);
</script>

<template>
  <div
    :class="{ 'margin-header': isOpen }"
    class="card-header"
    @click="toggleOpen()"
  >
    <h2>{{ title }}</h2>
    <ExpandToggle :is-open />
  </div>
</template>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
}

h2 {
  margin: 0;
}

.margin-header:has(+ *) {
  margin-block-end: 1rem;
}
</style>
