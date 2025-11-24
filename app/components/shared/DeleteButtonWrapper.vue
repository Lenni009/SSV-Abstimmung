<script setup lang="ts">
import { getUserVoteData } from '~/utils/api';
import DeleteButton from './DeleteButton.vue';

defineProps<{
  showText?: boolean;
}>();

const { voteId } = useVoteId();
const { loggedIn: isLoggedIn } = useUserSession();

const { data: userVoteData, refresh } = await getUserVoteData(voteId.value, false);

watchEffect(() => {
  if (isLoggedIn) refresh();
});
</script>

<template>
  <DeleteButton
    v-if="userVoteData?.isCreator"
    :show-text
  />
</template>
