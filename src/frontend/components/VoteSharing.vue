<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';

const props = defineProps<{
  voteId: number | string;
}>();

const voteUrl = computed(() => `${window.location.origin}/vote/${props.voteId}`);
</script>

<template>
  <article>
    <div>ID: {{ voteId }}</div>
    <div>
      <a
        :href="voteUrl"
        target="_blank"
        >{{ voteUrl }}</a
      >
      <button>Kopieren</button>
    </div>
    <div>
      <QrcodeVue
        :size="400"
        :value="voteUrl"
      />
    </div>
  </article>
</template>
