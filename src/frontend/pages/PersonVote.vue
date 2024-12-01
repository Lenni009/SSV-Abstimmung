<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue';

const boxes = ref<string[]>([]);

// get this data from backend
const candidates = ref(['test', 'baum']);

const amounfOfValidVotes = 3;
watchEffect(() => console.log(boxes.value));

const disableBoxes = computed(() => boxes.value.length >= amounfOfValidVotes);

function submitVote() {
  const validVotes = boxes.value.slice(0, amounfOfValidVotes);
  // send this to the backend
}
</script>

<template>
  <article
    v-for="candidate in candidates"
    class="person-vote-card"
  >
    <div>{{ candidate }}</div>
    <input
      v-for="n in amounfOfValidVotes"
      v-model="boxes"
      :value="`${candidate}-${n}`"
      :disabled="disableBoxes && !boxes.includes(`${candidate}-${n}`)"
      type="checkbox"
    />
  </article>
  <button @click="submitVote">Abschicken</button>
</template>

<style scoped>
.person-vote-card {
  display: flex;
  gap: 1rem;
  align-items: end;
}
</style>
