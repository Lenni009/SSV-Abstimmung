<script setup lang="ts">
import { NormalVoteSubmission, PersonVoteSubmission, type LooseNormalVoteSubmission } from '@/shared/types/vote';
import { useVoteId } from '../composables/useVoteId';
import { sendVote } from '../helpers/api';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';

const props = defineProps<{
  voteSubmission: PersonVoteSubmission | LooseNormalVoteSubmission;
}>();

const toast = useToast();
const { voteId } = useVoteId();

const emit = defineEmits(['submit']);

async function submitVote() {
  const submissionStructure = props.voteSubmission.voteType === 'normal' ? NormalVoteSubmission : PersonVoteSubmission;

  const { data, success } = submissionStructure.safeParse(props.voteSubmission);

  if (!success) {
    toast.error(errorMessages.badVoteFormat);
    return;
  }

  const voteRecorded = await sendVote(voteId.value, data);
  if (!voteRecorded) return;
  emit('submit');
}
</script>

<template>
  <button @click="submitVote">Abschicken</button>
</template>
