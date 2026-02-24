<script setup lang="ts">
import Notification from '../components/dashboard/Notification.vue';
import VoteCreator from '../components/dashboard/VoteCreator.vue';
import VoteJoin from '../components/dashboard/VoteJoin.vue';
import VoteTable from '../components/dashboard/VoteTable.vue';

const { loggedIn: isLoggedIn } = useUserSession();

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
    <Notification v-if="isLoggedIn" />
  </main>
</template>
