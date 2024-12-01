<script setup lang="ts">
import { ref, watchEffect } from 'vue';

const boxes = ref([]);

watchEffect(() => console.log(boxes.value));
</script>

<template>
  <input
    v-model="boxes"
    value="1"
    type="checkbox"
  />
  <input
    v-model="boxes"
    value="2"
    type="checkbox"
  />
  <input
    v-model="boxes"
    value="3"
    type="checkbox"
  />
</template>
