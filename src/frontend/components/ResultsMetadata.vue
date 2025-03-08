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
    <div class="meta-table">
      <p>Titel:</p>
      <p>{{ title }}</p>
      <p>Erstellt von:</p>
      <p>{{ voteCreator }}</p>
      <p>Erstellt am:</p>
      <p>{{ formattedDate }}</p>
      <p>Geheim:</p>
      <p>{{ isSecret ? 'Ja' : 'Nein' }}</p>
      <p>Frühzeitig beendet:</p>
      <p>{{ autoAbstainAmount ? 'Ja' : 'Nein' }}</p>
    </div>
  </article>
</template>

<style scoped>
.meta-table {
  display: grid;
  grid-template-columns: repeat(2, auto);
  gap: 0 0.5rem;

  p {
    margin: 0;

    /* all "heading" items */
    &:nth-child(2n-1) {
      --pico-font-weight: 600;
    }
  }
}
</style>
