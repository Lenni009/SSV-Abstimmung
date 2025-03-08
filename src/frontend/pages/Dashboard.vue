<script setup lang="ts">
import VoteCreator from '../components/VoteCreator.vue';
import VoteTable from '../components/VoteTable.vue';
import VoteJoin from '../components/VoteJoin.vue';
import Notification from '../components/Notification.vue';
</script>

<template>
  <main>
    <VoteCreator />
    <VoteJoin />
    <VoteTable />
    <Notification />
  </main>
</template>
