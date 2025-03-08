<script setup lang="ts">
import { computed } from 'vue';
import { formatTimestamp } from '../helpers/time';
import type { VoteResultsResponse } from '@/shared/types/results';

const props = defineProps<VoteResultsResponse>();

const formattedDate = computed(() => formatTimestamp(props.voteCreationTimestamp));
</script>

<template>
  <section class="title-section">
    <h3>Metadaten</h3>
    <div class="vote-meta">
      <p>Titel: {{ title }}</p>
      <p>Erstellt von: {{ voteCreator }}</p>
      <p>Erstellt am: {{ formattedDate }}</p>
      <p>Geheim: {{ isSecret ? 'Ja' : 'Nein' }}</p>
    </div>
  </section>
</template>

<style scoped>
.title-section {
  display: flex;
  flex-wrap: wrap;
  flex-direction: column;

  p {
    margin: 0;
  }

  .vote-meta {
    display: flex;
    flex-direction: column;
  }
}
</style>
