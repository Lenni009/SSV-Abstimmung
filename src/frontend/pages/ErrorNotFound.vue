<script setup lang="ts">
import ErrorWrapper from '../components/shared/ErrorWrapper.vue';
</script>

<template>
  <ErrorWrapper>
    <h2>404 - Not Found!</h2>
    <p>Die Seite konnte nicht gefunden werden.</p>
    <RouterLink
      to="/"
      role="button"
      replace
      >Zurück zur Hauptseite</RouterLink
    >
  </ErrorWrapper>
</template>
