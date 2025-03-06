<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import { buildExportFile } from '../helpers/export';
import { useObjectUrl } from '@vueuse/core';
import { computed } from 'vue';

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
    role="button"
    download
    >Exportieren</a
  >
</template>
