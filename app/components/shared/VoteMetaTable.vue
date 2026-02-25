<script setup lang="ts">
import type { TableObj } from '../../types/metaTable';
import UserName from './UserName.vue';

defineProps<{
  tableData: TableObj[];
}>();
</script>

<template>
  <div class="meta-table">
    <template v-for="{ heading, value, isUserName, isNameChanged } in tableData">
      <p>{{ heading }}:</p>
      <p>
        <NuxtTime
          v-if="value instanceof Date"
          :datetime="value"
        />
        <UserName
          v-else-if="isUserName"
          :is-name-changed="isNameChanged ?? false"
          :user-name="value"
        />
        <span v-else>{{ value }}</span>
      </p>
    </template>
  </div>
</template>

<style scoped>
.meta-table {
  display: grid;
  grid-template-columns: repeat(2, auto);
  gap: 0 0.5rem;

  &:deep(p) {
    margin: 0;

    /* all "heading" items */
    &:nth-child(2n-1) {
      --pico-font-weight: 600;
    }
  }
}
</style>
