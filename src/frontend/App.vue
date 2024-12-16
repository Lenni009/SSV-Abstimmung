<script setup lang="ts">
import Dashboard from './pages/Dashboard.vue';
import PageHeader from './components/PageHeader.vue';
</script>

<template>
  <PageHeader />
  <!-- <p>DASHBOARD</p> -->
  <Dashboard />
  <!-- <p>ABSTIMMUNG</p>
  <Vote />
  <p>PERSONENWAHL</p>
  <PersonVote /> -->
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
