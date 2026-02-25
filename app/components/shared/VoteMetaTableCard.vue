<script setup lang="ts">
import type { TableObj } from '@/types/metaTable';
import VoteMetaTable from './VoteMetaTable.vue';

defineProps<{
  tableData: TableObj[];
}>();
</script>

<template>
  <article>
    <h3>Metadaten</h3>
    <VoteMetaTable :table-data />
  </article>
</template>
