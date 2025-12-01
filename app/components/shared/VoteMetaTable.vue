<script setup lang="ts">
import type { TableObj } from '../../types/metaTable';
import UserName from './UserName.vue';

defineProps<{
  tableData: TableObj[];
}>();
</script>

<template>
  <article>
    <h3>Metadaten</h3>
    <div class="meta-table">
      <template v-for="{ heading, value, isUserName, isNameChanged, clientOnly } in tableData">
        <p>{{ heading }}:</p>
        <p>
          <ClientOnly v-if="clientOnly">
            <span>{{ value }}</span>
          </ClientOnly>
          <UserName
            v-else-if="isUserName"
            :is-name-changed="isNameChanged ?? false"
            :user-name="value"
          />
          <span v-else>{{ value }}</span>
        </p>
      </template>
    </div>
  </article>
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
