<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  resultsHash: string | null;
}>();

const userHash = ref('');

const hashesMatch = computed(() => userHash.value === props.resultsHash);
</script>

<template>
  <section>
    <label>
      <span>Verifikationscode:</span>
      <input
        v-model="userHash"
        :aria-invalid="userHash ? !hashesMatch : undefined"
        type="text"
      />
    </label>
    <p>Hash dieser Abstimmung: {{ resultsHash }}</p>
  </section>
</template>
