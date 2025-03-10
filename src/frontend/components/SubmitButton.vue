<script setup lang="ts">
import { NormalVoteSubmission, PersonVoteSubmission, type LooseNormalVoteSubmission } from '@/shared/types/vote';
import { useVoteId } from '../composables/useVoteId';
import { sendVote } from '../helpers/api';
import { useToast } from 'vue-toastification';
import { errorMessages } from '../variables/toastMessages';
import { computed, ref } from 'vue';

const props = defineProps<{
  voteSubmission: PersonVoteSubmission | LooseNormalVoteSubmission;
}>();

const toast = useToast();
const { voteId } = useVoteId();

const isLoading = ref(false);

const emit = defineEmits(['submit']);

async function submitVote() {
  isLoading.value = true;
  const submissionStructure = props.voteSubmission.voteType === 'normal' ? NormalVoteSubmission : PersonVoteSubmission;

  const { data, success } = submissionStructure.safeParse(props.voteSubmission);

  if (!success) {
    toast.error(errorMessages.badVoteFormat);
    return;
  }

  const voteRecorded = await sendVote(voteId.value, data);
  if (!voteRecorded) {
    isLoading.value = false;
    return;
  }
  emit('submit');
}

const buttonText = computed(() => (isLoading.value ? '' : 'Abschicken'));
</script>

<template>
  <button
    :aria-busy="isLoading"
    :disabled="isLoading"
    @click="submitVote"
  >
    {{ buttonText }}
  </button>
</template>
