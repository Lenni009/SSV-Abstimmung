<script setup lang="ts">
import { refAutoReset } from '@vueuse/core';
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';
import { Icon } from '@iconify/vue';
import { useVoteId } from '../../composables/useVoteId';

const props = defineProps<{
  url: string;
  title: string;
  titleTag?: string;
}>();

const { voteId } = useVoteId();

const isCopied = refAutoReset(false, 1500); // NoSonar reset message after 1.5s
const copyBtnText = computed(() => (isCopied.value ? 'Kopiert!' : 'Kopieren'));
const copyBtnIcon = computed(() => (isCopied.value ? 'material-symbols:check' : 'ic:baseline-content-copy'));

function copyUrl() {
  navigator.clipboard.writeText(props.url);
  isCopied.value = true;
}
</script>

<template>
  <article class="sharing-wrapper text-center">
    <component :is="titleTag ?? 'h2'">{{ title }}</component>
    <div>Abstimmungs-ID: {{ voteId }}</div>
    <div class="vote-link">
      <a
        :href="url"
        target="_blank"
        >{{ url }}</a
      >
      <button
        :class="{ outline: !isCopied }"
        :title="copyBtnText"
        @click="copyUrl"
      >
        <Icon
          :icon="copyBtnIcon"
          height="24"
          width="24"
        />
      </button>
    </div>
    <QrcodeVue
      :margin="1"
      :size="1000"
      :value="url"
      class="qr-code"
    />
  </article>
</template>

<style scoped>
.sharing-wrapper {
  flex: 1;
  font-size: larger;

  .vote-link {
    display: flex;
    flex-wrap: wrap;
    margin-block-end: 1rem;
    justify-content: center;
    align-items: center;
    gap: 0.25rem 1rem;
  }
}

:deep(.qr-code) {
  display: block;
  margin-inline: auto;
  width: min(80%, 100svh) !important;
  height: auto !important;
}
</style>
