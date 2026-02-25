<script setup lang="ts">
import type { TableObj } from '@/types/metaTable';
import VoteMetaTableCard from '../shared/VoteMetaTableCard.vue';
import type { VoteResults } from '~/types/voteMeta';
import { booleanToLanguage } from '../../utils/text';
import { timestampToDate } from '../../utils/time';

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
    value: timestampToDate(props.createdAt),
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
  <VoteMetaTableCard :table-data />
</template>
