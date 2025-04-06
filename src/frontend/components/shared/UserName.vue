<script setup lang="ts">
defineProps<{
  userName: string;
  isNameChanged: boolean;
}>();
</script>

<template>
  <span
    :class="{ 'name-changed': isNameChanged }"
    :title="isNameChanged ? 'Name geändert' : undefined"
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
