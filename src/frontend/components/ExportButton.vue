<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/contracts';
import { buildExportFile } from '../helpers/export';
import { useObjectUrl } from '@vueuse/core';

const props = defineProps<{
  voteData: VoteResultsResponse;
}>();

const fileObjUrl = useObjectUrl(buildExportFile(props.voteData));
</script>

<template>
  <a
    :href="fileObjUrl"
    role="button"
    download
    >Exportieren</a
  >
</template>
