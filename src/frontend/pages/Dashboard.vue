<script setup lang="ts">
import { ref } from 'vue';
import VoteSharing from '../components/VoteSharing.vue';
import VoteCreator from '../components/VoteCreator.vue';

const voteId = ref(0);
const voteTitle = ref('');

const updateVoteId = (id: number) => (voteId.value = id);
</script>

<template>
  <VoteCreator @create="(id) => updateVoteId(id)" />

  <VoteSharing
    v-if="voteId"
    :vote-id
    :vote-title
  />

  <article>
    <h2>Ergebnisse</h2>
    <!-- chart.js chart -->
  </article>
</template>
