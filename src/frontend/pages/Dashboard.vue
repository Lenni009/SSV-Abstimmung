<script setup lang="ts">
import VoteCreator from '../components/VoteCreator.vue';
import VoteTable from '../components/VoteTable.vue';
import VoteJoin from '../components/VoteJoin.vue';
import { useRouter } from 'vue-router';

const router = useRouter();

function goToVoteCreationScreen(id: number) {
  router.push(`/create/${id}`);
}
</script>

<template>
  <VoteCreator @create="(id) => goToVoteCreationScreen(id)" />
  <VoteJoin />
  <VoteTable />
</template>
