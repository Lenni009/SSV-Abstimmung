<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  title: string;
  voteCreator: string;
  voteCreationTimestamp: number;
}>();

const formattedDate = computed(() => new Date(props.voteCreationTimestamp).toLocaleDateString());
</script>

<template>
  <section class="title-section">
    <h3>{{ title }}</h3>
    <div class="vote-meta">
      <p>Erstellt von: {{ voteCreator }}</p>
      <p>Erstellt am: {{ formattedDate }}</p>
    </div>
  </section>
</template>

<style scoped>
.title-section {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;

  h3 {
    margin: 0;
  }

  .vote-meta {
    display: flex;
    flex-direction: column;

    p {
      margin: 0;
    }
  }
}
</style>
