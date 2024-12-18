<script setup lang="ts">
import { computed } from 'vue';
import PageHeader from './components/PageHeader.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const isLegalPage = computed(() => route.meta.isLegalPage);
</script>

<template>
  <PageHeader />
  <RouterView />

  <!-- <p>DASHBOARD</p> -->
  <!-- <Dashboard /> -->
  <!-- <p>ABSTIMMUNG</p>
  <Vote />
  <p>PERSONENWAHL</p>
  <PersonVote /> -->
  <hr />
  <footer
    class="footer"
    v-if="!isLegalPage"
  >
    <RouterLink to="/imprint">Impressum</RouterLink>
    <span>|</span>
    <RouterLink to="/privacy">Datenschutz</RouterLink>
  </footer>
</template>

<style scoped>
.footer {
  margin-block: 3rem 2rem;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}
</style>
