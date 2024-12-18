<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';

const props = defineProps<{
  voteId: number | string;
}>();

const voteUrl = computed(() => `${window.location.origin}/vote/${props.voteId}`);
</script>

<template>
  <article class="sharing-wrapper">
    <div>ID: {{ voteId }}</div>
    <div>
      <a
        :href="voteUrl"
        target="_blank"
        >{{ voteUrl }}</a
      >
      <button>Kopieren</button>
    </div>
    <QrcodeVue
      :size="1000"
      :value="voteUrl"
      class="qr-code"
    />
  </article>
</template>

<style scoped>
.sharing-wrapper {
  flex: 1;
}

:deep(.qr-code) {
  display: block;
  margin-inline: auto;
  width: min(80%, 100svh) !important;
  height: auto !important;
}
</style>
