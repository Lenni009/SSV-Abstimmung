<script setup lang="ts">
import { computed, defineAsyncComponent } from 'vue';

const isPersonVote = computed(() => true);

const VoteComponent = defineAsyncComponent(
  () => import(`../components/${isPersonVote.value ? 'Person' : 'Normal'}Vote.vue`)
);
</script>

<template>
  <main>
    <VoteComponent />
  </main>
</template>
