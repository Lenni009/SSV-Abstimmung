<script setup lang="ts">
import { refAutoReset } from '@vueuse/core';
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';

const props = defineProps<{
  voteId: number | string;
}>();

const voteUrl = computed(() => `${window.location.origin}/vote/${props.voteId}`);

const copyBtnText = refAutoReset('Kopieren', 1500); // NoSonar reset message after 1.5s

function copyUrl() {
  navigator.clipboard.writeText(voteUrl.value);
  copyBtnText.value = 'Kopiert!';
}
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
      <button
        class="copy-btn"
        @click="copyUrl"
      >
        {{ copyBtnText }}
      </button>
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

  .copy-btn {
    margin-block-end: 1rem;
    margin-inline-start: 1rem;
  }
}

:deep(.qr-code) {
  display: block;
  margin-inline: auto;
  width: min(80%, 100svh) !important;
  height: auto !important;
}
</style>
