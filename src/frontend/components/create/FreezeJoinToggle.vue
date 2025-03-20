<script setup lang="ts">
import { useVoteId } from '@/frontend/composables/useVoteId';
import { toggleVoteJoin } from '@/frontend/helpers/api';
import { errorMessages } from '@/frontend/variables/toastMessages';
import { useToggle } from '@vueuse/core';
import { ref, watch } from 'vue';
import { useToast } from 'vue-toastification';

const props = defineProps<{
  joinEnabled: boolean;
}>();

const toast = useToast();
const { voteId } = useVoteId();

const isJoinEnabled = ref(props.joinEnabled);
const toggleJoinEnabled = useToggle(isJoinEnabled);

const emit = defineEmits<{
  change: [isJoinEnabled: boolean];
}>();

// using a watcher instead of an event handler to get access to the old and new status
watch(isJoinEnabled, async (newJoinStatus, oldJoinStatus) => {
  try {
    const data = await toggleVoteJoin(voteId.value, newJoinStatus);

    if (data && newJoinStatus === data.isJoinEnabled) {
      emit('change', newJoinStatus);
      return;
    }
    toggleJoinEnabled(data?.isJoinEnabled ?? oldJoinStatus); // if in doubt, use server status
    toast.error(errorMessages.freezeFailed); // if they don't agree, notify the user about the mismatch
  } catch (e) {
    toggleJoinEnabled(oldJoinStatus);
    console.error(e);
  }
});
</script>

<template>
  <label class="freeze-toggle">
    <span>Beitritt aktiviert</span>
    <input
      v-model="isJoinEnabled"
      :aria-checked="joinEnabled"
      :checked="joinEnabled"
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
