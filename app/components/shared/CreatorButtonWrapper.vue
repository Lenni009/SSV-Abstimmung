<script setup lang="ts">
import { getUserVoteData } from '~/utils/api';

const { voteId } = useVoteId();
const { loggedIn: isLoggedIn } = useUserSession();

const { data: userVoteData, refresh } = await getUserVoteData(voteId.value, { immediate: false });

watchEffect(() => {
  if (isLoggedIn.value) refresh();
});
</script>

<template>
  <template v-if="userVoteData?.isCreator">
    <slot></slot>
  </template>
</template>
