<script setup lang="ts">
import ExpandHeader from './ExpandHeader.vue';
import { autoAnimateOptions } from '../../variables/animate';
import { vAutoAnimate } from '@formkit/auto-animate';

defineProps<{
  title: string;
}>();

const isOpen = defineModel<boolean>({ required: true });
</script>

<template>
  <article v-auto-animate="autoAnimateOptions">
    <ExpandHeader
      v-model="isOpen"
      :title
    />
    <template v-if="isOpen">
      <slot></slot>
    </template>
  </article>
</template>
