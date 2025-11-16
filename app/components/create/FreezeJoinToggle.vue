<script setup lang="ts">
import { useVoteId } from '@/composables/useVoteId';
import { toggleVoteJoin } from '@/utils/api';
import { errorMessages } from '@/variables/toastMessages';
import { useToast } from 'vue-toastification';

const toast = useToast();

const { isJoinEnabled } = useJoinEnabledState();
const { voteId } = useVoteId();

const toggleJoinEnabled = useToggle(isJoinEnabled);

// using a watcher instead of an event handler to get access to the old and new status
watch(isJoinEnabled, async (newJoinStatus, oldJoinStatus) => {
  let isError = false;
  try {
    const data = await toggleVoteJoin(voteId.value, newJoinStatus);

    if (data && newJoinStatus === data.isJoinEnabled) {
      return;
    }
    toggleJoinEnabled(data?.isJoinEnabled ?? oldJoinStatus); // if in doubt, use server status
    isError = true;
  } catch (e) {
    isError = true;
    toggleJoinEnabled(oldJoinStatus);
    console.error(e);
  } finally {
    if (isError) toast.error(errorMessages.freezeFailed);
  }
});
</script>

<template>
  <label class="freeze-toggle">
    <span>Beitritt aktiviert</span>
    <input
      v-model="isJoinEnabled"
      :aria-checked="isJoinEnabled"
      class="outline"
      role="switch"
      type="checkbox"
    />
  </label>
</template>

<style scoped>
.freeze-toggle {
  display: flex;
  gap: 0.5rem;
  align-items: center;

  input {
    margin: 0;
  }
}
</style>
