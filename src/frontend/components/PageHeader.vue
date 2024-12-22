<script setup lang="ts">
import { useRoute } from 'vue-router';
import LoginButton from './LoginButton.vue';
import { computed } from 'vue';

const route = useRoute();

const isLegalPage = computed(() => route.meta.isLegalPage);
</script>

<template>
  <header>
    <nav>
      <ul v-if="isLegalPage">
        <li><RouterLink to="/">&larr; Zurück zur Hauptseite</RouterLink></li>
      </ul>
      <ul>
        <li><h1>SSV-Abstimmung</h1></li>
      </ul>
      <ul>
        <li v-if="!isLegalPage">
          <LoginButton />
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
h1 {
  margin: 0;
}
</style>
