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
      <ul
        v-if="isInfoPage"
        class="backlink"
      >
        <li><RouterLink to="/">&larr; Zurück zur Hauptseite</RouterLink></li>
      </ul>
      <ul>
        <li>
          <RouterLink
            class="h1-link"
            to="/"
            ><h1 class="m-0">SSV-Abstimmung</h1></RouterLink
          >
        </li>
      </ul>
      <ul class="action-buttons">
        <li>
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

/* I don't really like using media queries, but it seems necessary to achieve this specific stacking layout with this specific markup */
@media (max-width: 767px) {
  .backlink {
    order: 1;
  }
}

@media (max-width: 448px) {
  .action-buttons {
    order: 1;
  }
}

.h1-link {
  text-decoration: none;
}
</style>
