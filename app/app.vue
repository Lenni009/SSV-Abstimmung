<script setup lang="ts">
import '@picocss/pico';
import './styles/styles.css';
import PageHeader from './components/shared/PageHeader.vue';

const route = useRoute();

const isLegalPage = computed(() => route.meta.isInfoPage);
</script>

<template>
  <div class="container">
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
  </div>
</template>

<style scoped>
.footer {
  margin-block: 3rem 2rem;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}
</style>
