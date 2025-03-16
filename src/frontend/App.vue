<script setup lang="ts">
import { computed } from 'vue';
import PageHeader from './components/shared/PageHeader.vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const isLegalPage = computed(() => route.meta.isInfoPage);
</script>

<template>
  <PageHeader />
  <RouterView />
  <template v-if="!isLegalPage">
    <hr />
    <footer class="footer">
      <RouterLink to="/transparency">Transparenz</RouterLink>
      <span>|</span>
      <RouterLink to="/imprint">Impressum</RouterLink>
      <span>|</span>
      <RouterLink to="/privacy">Datenschutz</RouterLink>
    </footer>
  </template>
</template>

<style scoped>
.footer {
  margin-block: 3rem 2rem;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}
</style>
