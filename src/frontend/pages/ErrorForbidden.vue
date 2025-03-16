<script setup lang="ts">
import ErrorWrapper from '../components/ErrorWrapper.vue';
</script>

<template>
  <ErrorWrapper>
    <h2>403 - Forbidden!</h2>
    <slot></slot>
  </ErrorWrapper>
</template>
