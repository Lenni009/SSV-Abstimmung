<script setup lang="ts">
import { onMounted, ref } from 'vue';
import Dashboard from './pages/Dashboard.vue';
import PersonVote from './pages/PersonVote.vue';
import Vote from './pages/Vote.vue';

const testRef = ref('');

onMounted(async () => {
  const r = await fetch('http://localhost:8000/api');
  const data = await r.text();
  testRef.value = data;
});
</script>

<template>
  <h1 class="text-center">SSV-Abstimmung</h1>
  <div>{{ testRef }}</div>
  <p>DASHBOARD</p>
  <Dashboard />
  <p>ABSTIMMUNG</p>
  <Vote />
  <p>PERSONENWAHL</p>
  <PersonVote />
  <footer class="footer">
    <a href="./impressum.html">Impressum</a>
    <span>|</span>
    <a href="./datenschutz.html">Datenschutz</a>
  </footer>
</template>

<style scoped>
.footer {
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}
</style>
