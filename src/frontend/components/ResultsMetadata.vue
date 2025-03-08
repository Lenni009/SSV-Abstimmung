<script setup lang="ts">
import { computed } from 'vue';
import { formatTimestamp } from '../helpers/time';
import type { VoteResultsResponse } from '@/shared/types/results';

const props = defineProps<VoteResultsResponse>();

const formattedDate = computed(() => formatTimestamp(props.voteCreationTimestamp));
</script>

<template>
  <article>
    <h3>Metadaten</h3>
    <p>Titel: {{ title }}</p>
    <p>Erstellt von: {{ voteCreator }}</p>
    <p>Erstellt am: {{ formattedDate }}</p>
    <p>Geheim: {{ isSecret ? 'Ja' : 'Nein' }}</p>
  </article>
</template>

<style scoped>
p {
  margin: 0;
}
</style>
