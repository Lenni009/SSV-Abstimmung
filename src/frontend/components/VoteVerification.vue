<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  resultsHash: string | null;
}>();

const userHash = ref('');

const hashesMatch = computed(() => userHash.value === props.resultsHash);
</script>

<template>
  <article>
    <h3>Verifikation</h3>
    <label>
      <span>Verifikationscode:</span>
      <input
        v-model="userHash"
        :aria-invalid="userHash ? !hashesMatch : undefined"
        autocomplete="off"
        type="text"
      />
    </label>
    <p class="m-0 vote-hash">Berechneter Hash dieser Abstimmung: {{ resultsHash }}</p>
  </article>
</template>

<style scoped>
.vote-hash {
  font-size: smaller;
}
</style>
