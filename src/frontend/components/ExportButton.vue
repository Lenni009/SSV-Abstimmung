<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/contracts';
import { computed } from 'vue';
import { buildExportFile } from '../helpers/export';
import { useObjectUrl } from '@vueuse/core';

const props = defineProps<{
  voteData: VoteResultsResponse;
}>();

const fileObjUrl = computed(() => useObjectUrl(buildExportFile(props.voteData)));
</script>

<template>
  <a
    :href="fileObjUrl.value"
    role="button"
    download
    >Exportieren</a
  >
</template>
