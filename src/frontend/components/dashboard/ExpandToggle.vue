<script setup lang="ts">
import { computed } from 'vue';
import toggleExpandIconPath from '@/frontend/assets/expand.svg';

const props = defineProps<{
  isOpen: boolean;
}>();

const expandIconTitle = computed(() => (props.isOpen ? 'Schließen' : 'Öffnen'));
</script>

<template>
  <img
    :alt="expandIconTitle"
    :class="{ rotate: isOpen }"
    :src="toggleExpandIconPath"
    :title="expandIconTitle"
    class="expand-toggle"
  />
</template>

<style scoped>
.expand-toggle {
  cursor: pointer;
  transition: rotate var(--pico-transition);

  &:not(.rotate) {
    rotate: -90deg;
  }

  [data-theme='dark'] & {
    filter: invert(1);
  }
}
</style>
