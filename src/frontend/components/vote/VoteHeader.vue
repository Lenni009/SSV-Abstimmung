<script setup lang="ts">
defineProps<{
  title: string;
  description: string;
}>();
</script>

<template>
  <p class="text-bold">{{ title }}</p>
  <p
    v-if="description"
    class="vote-description"
  >
    {{ description }}
  </p>
</template>
