<script setup lang="ts">
import { computed } from 'vue';
import VoteMetaTable from '../shared/VoteMetaTable.vue';
import type { TableObj } from '../../types/metaTable';
import { booleanToLanguage } from '../../utils/text';
import type { VoteResultsMeta } from '#shared/types/vote';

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
  <VoteMetaTable :table-data />
</template>
