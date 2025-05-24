<script setup lang="ts">
import VoteCreator from '../components/dashboard/VoteCreator.vue';
import VoteTable from '../components/dashboard/VoteTable.vue';
import VoteJoin from '../components/dashboard/VoteJoin.vue';
import Notification from '../components/dashboard/Notification.vue';
import { ref, watchEffect } from 'vue';

const isCreatorOpen = ref(false);
const isJoinOpen = ref(false);

watchEffect(() => {
  if (isCreatorOpen.value) isJoinOpen.value = false;
});

watchEffect(() => {
  if (isJoinOpen.value) isCreatorOpen.value = false;
});
</script>

<template>
  <main>
    <VoteCreator v-model="isCreatorOpen" />
    <VoteJoin v-model="isJoinOpen" />
    <hr />
    <VoteTable />
    <Notification />
  </main>
</template>
