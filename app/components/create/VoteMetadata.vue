<script setup lang="ts">
import type { TableObj } from '../../types/metaTable';
import VoteMetaTableCard from '../shared/VoteMetaTableCard.vue';
import type { VoteResultsMeta } from '#shared/types/vote';
import { booleanToLanguage } from '../../utils/text';

const props = defineProps<VoteResultsMeta>();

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
    heading: 'Personenwahl',
    value: booleanToLanguage(props.isPersonVote),
  },
  {
    heading: 'Geheim',
    value: booleanToLanguage(props.isSecret),
  },
]);
</script>

<template>
  <VoteMetaTableCard :table-data />
</template>
