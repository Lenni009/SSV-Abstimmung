<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import { buildExportFile } from '../helpers/export';
import { useObjectUrl } from '@vueuse/core';
import { computed } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps<{
  voteData: VoteResultsResponse;
  resultsHash: string | null;
}>();

const file = computed(() => buildExportFile(props.voteData, props.resultsHash));
const fileObjUrl = useObjectUrl(file);
</script>

<template>
  <a
    :href="fileObjUrl"
    class="export-button"
    role="button"
    download
  >
    <Icon
      class="export-icon"
      icon="material-symbols:download-rounded"
    />
    <span>Exportieren</span></a
  >
</template>

<style scoped>
.export-button {
  display: flex;
  align-items: center;
  gap: 0.25rem;

  .export-icon {
    font-size: 1.25rem;
  }
}
</style>
