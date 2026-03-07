<script setup lang="ts">
const result = ref('');

async function sendTest() {
  const data = await $fetch('/api/public/admin/test');
  result.value = data;
}
</script>

<template>
  <div>Hello World</div>
  <button @click="sendTest">Send Test</button>
  <div>{{ result }}</div>
</template>
