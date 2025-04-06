<script setup lang="ts">
import { computed } from 'vue';
import { formatTimestamp } from '../../helpers/time';
import type { VoteResults } from '@/shared/types/results';
import { booleanToLanguage } from '../../helpers/text';
import VoteMetaTable from '../shared/VoteMetaTable.vue';
import type { TableObj } from '@/frontend/types/metaTable';

const props = defineProps<VoteResults>();

const tableData = computed<TableObj[]>(() => [
  {
    heading: 'Titel',
    value: props.title,
  },
  {
    heading: 'Beschreibung',
    value: props.description,
  },
  {
    heading: 'Gremium',
    value: props.board,
  },
  {
    heading: 'Erstellt von',
    value: props.createdBy.userName ?? '',
    isUserName: true,
    isNameChanged: props.createdBy.isNameChanged,
  },
  {
    heading: 'Erstellt am',
    value: formatTimestamp(props.createdAt),
  },
  {
    heading: 'Geheim',
    value: booleanToLanguage(props.isSecret),
  },
  {
    heading: 'Vorzeitig beendet',
    value: booleanToLanguage(Boolean(props.autoAbstainAmount)),
  },
]);
</script>

<template>
  <VoteMetaTable :table-data />
</template>
