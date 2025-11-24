<script setup lang="ts">
import { getUserVoteData } from '~/utils/api';
import DeleteButton from './DeleteButton.vue';

defineProps<{
  showText?: boolean;
}>();

const { voteId } = useVoteId();
const { data: userVoteData } = await getUserVoteData(voteId.value);
</script>

<template>
  <DeleteButton
    v-if="userVoteData?.isCreator"
    :show-text
  />
</template>
