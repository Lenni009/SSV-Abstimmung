<script setup lang="ts">
defineProps<{
  userName: string;
  isNameChanged: boolean;
  is?: string;
}>();
</script>

<template>
  <ClientOnly>
    <component
      :class="{ 'name-changed': isNameChanged }"
      :is="is ?? 'span'"
      :title="isNameChanged ? 'Name geändert' : undefined"
      dir="ltr"
    >
      {{ userName }}
    </component>
  </ClientOnly>
</template>

<style scoped>
.name-changed::after {
  content: '*';
  font-size: medium;
  vertical-align: top;
}
</style>
