<script setup lang="ts">
import Dashboard from './pages/Dashboard.vue';
import PersonVote from './pages/PersonVote.vue';
import Vote from './pages/Vote.vue';
</script>

<template>
  <h1 class="text-center">SSV-Abstimmung</h1>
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
