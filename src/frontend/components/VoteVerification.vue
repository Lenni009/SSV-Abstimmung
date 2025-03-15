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
    <label for="verificationCode">Verifikationscode:</label>
    <input
      v-model="userHash"
      :aria-invalid="userHash ? !hashesMatch : undefined"
      autocomplete="off"
      id="verificationCode"
      type="text"
    />
    <p class="m-0 vote-hash">Berechneter Hash dieser Abstimmung: {{ resultsHash }}</p>
  </article>
</template>

<style scoped>
.vote-hash {
  font-size: smaller;
}
</style>
