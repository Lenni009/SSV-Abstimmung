<script setup lang="ts">
import { computed } from 'vue';
import { formatTimestamp } from '../helpers/time';
import type { VoteResults } from '@/shared/types/results';
import { booleanToLanguage } from '../helpers/text';

const props = defineProps<VoteResults>();

const formattedDate = computed(() => formatTimestamp(props.createdAt));
</script>

<template>
  <article>
    <h3>Metadaten</h3>
    <div class="meta-table">
      <p>Titel:</p>
      <p>{{ title }}</p>
      <p>Gremium:</p>
      <p>{{ board }}</p>
      <p>Erstellt von:</p>
      <p>{{ createdBy }}</p>
      <p>Erstellt am:</p>
      <p>{{ formattedDate }}</p>
      <p>Geheim:</p>
      <p>{{ booleanToLanguage(isSecret) }}</p>
      <p>Vorzeitig beendet:</p>
      <p>{{ booleanToLanguage(Boolean(autoAbstainAmount)) }}</p>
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
