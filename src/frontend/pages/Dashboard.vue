<script setup lang="ts">
import VoteCreator from '../components/dashboard/VoteCreator.vue';
import VoteTable from '../components/dashboard/VoteTable.vue';
import VoteJoin from '../components/dashboard/VoteJoin.vue';
import Notification from '../components/dashboard/Notification.vue';
</script>

<template>
  <main>
    <VoteCreator />
    <VoteJoin />
    <hr>
    <VoteTable />
    <Notification />
  </main>
</template>
