<script setup lang="ts">
import Dashboard from './pages/Dashboard.vue';
import PersonVote from './pages/PersonVote.vue';
import Vote from './pages/Vote.vue';
</script>

<template>
  <h1>SSV-Wahl</h1>
  <p>DASHBOARD</p>
  <Dashboard />
  <p>ABSTIMMUNG</p>
  <Vote />
  <p>PERSONENWAHL</p>
  <PersonVote />
</template>
