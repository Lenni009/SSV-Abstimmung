<script setup lang="ts">
import { getUserVoteData } from '~/utils/api';
import DeleteButton from './DeleteButton.vue';

const { voteId } = useVoteId();
const { loggedIn: isLoggedIn } = useUserSession();

const { data: userVoteData, refresh } = await getUserVoteData(voteId.value, false);

watchEffect(() => {
  if (isLoggedIn.value) refresh();
});
</script>

<template>
  <DeleteButton v-if="userVoteData?.isCreator" />
</template>
