<script setup lang="ts">
defineProps<{
  userName: string;
  isChanged: boolean;
}>();
</script>

<template>
  <span
    :class="{ 'name-changed': isChanged }"
    :title="isChanged ? 'Name geändert' : undefined"
    dir="ltr"
  >
    {{ userName }}
  </span>
</template>

<style scoped>
.name-changed::after {
  content: '*';
  font-size: medium;
  vertical-align: top;
}
</style>
