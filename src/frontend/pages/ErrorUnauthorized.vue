<script setup lang="ts">
import ErrorWrapper from '../components/shared/ErrorWrapper.vue';
</script>

<template>
  <ErrorWrapper>
    <h2>401 - Unauthorized!</h2>
    <slot></slot>

    <template #links>
      <slot name="links"></slot>
    </template>
  </ErrorWrapper>
</template>
