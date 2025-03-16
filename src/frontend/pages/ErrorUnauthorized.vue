<script setup lang="ts">
import ErrorWrapper from '../components/ErrorWrapper.vue';
</script>

<template>
  <ErrorWrapper>
    <h2>401 - Unauthorized!</h2>
    <slot></slot>
  </ErrorWrapper>
</template>
