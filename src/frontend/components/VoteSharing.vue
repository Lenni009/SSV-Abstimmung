<script setup lang="ts">
import { refAutoReset } from '@vueuse/core';
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';
import { Icon } from '@iconify/vue';

const props = defineProps<{
  voteId: number | string;
}>();

const voteUrl = computed(() => `${window.location.origin}/vote/${props.voteId}`);

const isCopied = refAutoReset(false, 1500); // NoSonar reset message after 1.5s
const copyBtnText = computed(() => (isCopied.value ? 'Kopiert!' : 'Kopieren'));
const copyBtnIcon = computed(() => (isCopied.value ? 'material-symbols:check' : 'ic:baseline-content-copy'));

function copyUrl() {
  navigator.clipboard.writeText(voteUrl.value);
  isCopied.value = true;
}
</script>

<template>
  <article class="sharing-wrapper text-center">
    <div>Abstimmungs-ID: {{ voteId }}</div>
    <div class="vote-link ">
      <a
        :href="voteUrl"
        target="_blank"
        >{{ voteUrl }}</a
      >
      <button
        :class="{ outline: !isCopied }"
        :title="copyBtnText"
        class="copy-btn"
        @click="copyUrl"
      >
        <Icon
          :icon="copyBtnIcon"
          width="24"
          height="24"
        />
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
  font-size: larger;

  .vote-link {
    margin-block-end: 0.5rem;
  }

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
