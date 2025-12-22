<script setup lang="ts">
import '@picocss/pico';
import './styles/styles.css';
import PageHeader from './components/shared/PageHeader.vue';

const route = useRoute();

const isLegalPage = computed(() => route.meta.isInfoPage);
</script>

<template>
  <div
    class="sticky-top"
    id="banner-area"
  >
    <!-- this is just an empty container so we can teleport things here -->
  </div>
  <div class="container">
    <PageHeader />
    <NuxtPage />
    <template v-if="!isLegalPage">
      <hr />
      <footer class="footer">
        <NuxtLink to="/transparency">Transparenz</NuxtLink>
        <span>|</span>
        <NuxtLink to="/imprint">Impressum</NuxtLink>
        <span>|</span>
        <NuxtLink to="/privacy">Datenschutz</NuxtLink>
      </footer>
    </template>
  </div>
</template>

<style scoped>
.sticky-top {
  position: sticky;
  top: 0;
  z-index: 1;
}

.footer {
  margin-block: 3rem 2rem;
  display: flex;
  gap: 0.5rem;
  justify-content: center;
}
</style>
