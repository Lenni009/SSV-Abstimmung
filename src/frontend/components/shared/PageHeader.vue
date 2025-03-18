<script setup lang="ts">
import { useRoute } from 'vue-router';
import LoginButton from './LoginButton.vue';
import { computed } from 'vue';
import ThemeSwitch from './ThemeSwitch.vue';

const route = useRoute();

const isInfoPage = computed(() => route.meta.isInfoPage);
</script>

<template>
  <header>
    <nav class="nav-wrapper">
      <ul v-if="isInfoPage">
        <li><RouterLink to="/">&larr; Zurück zur Hauptseite</RouterLink></li>
      </ul>
      <ul>
        <li><h1 class="m-0">SSV-Abstimmung</h1></li>
      </ul>
      <ul>
        <li v-if="!isInfoPage">
          <LoginButton />
        </li>
        <li>
          <ThemeSwitch />
        </li>
      </ul>
    </nav>
  </header>
</template>

<style scoped>
.nav-wrapper {
  flex-wrap: wrap-reverse;
}
</style>
