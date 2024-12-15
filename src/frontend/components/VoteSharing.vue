<script setup lang="ts">
import QrcodeVue from 'qrcode.vue';
import { computed } from 'vue';

const props = defineProps<{
  voteId: number;
  voteTitle: string;
}>();

const voteUrl = computed(() => `${window.location.origin}/vote?id=${props.voteId}`);
</script>

<template>
  <article>
    <h2>Abstimmung:</h2>
    <p>{{ voteTitle }}</p>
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
