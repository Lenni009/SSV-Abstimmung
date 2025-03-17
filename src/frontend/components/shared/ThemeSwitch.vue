<script setup lang="ts">
import { useDark, useToggle } from '@vueuse/core';
import { Icon } from '@iconify/vue';

const isDark = useDark({ attribute: 'data-theme' });
const toggleDark = useToggle(isDark);
</script>

<template>
  <button
    aria-label="Farbschema ändern"
    class="outline"
    title="Farbschema ändern"
    @click="toggleDark()"
  >
    <span class="icon-wrapper">
      <Icon icon="ix:light-dark" />
    </span>
  </button>
</template>

<style scoped>
.icon-wrapper {
  display: inline-flex;
  vertical-align: sub;
}
</style>
