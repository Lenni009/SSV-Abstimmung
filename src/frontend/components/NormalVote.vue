<script setup lang="ts">
import { onMounted, ref, watchEffect } from 'vue';
import { useVoteId } from '../composables/useVoteId';
import { useRouter } from 'vue-router';
import { useWebSocket } from '@vueuse/core';
import { heartBeatMessage } from '../variables/websocket';

const router = useRouter();
const { voteId } = useVoteId();

defineProps<{
  title: string;
}>();

const selectedOption = ref('');

const { status, data, send, open, close } = useWebSocket(`${import.meta.env.VITE_API_WS_URL}/ws/${voteId.value}`, {
  heartbeat: {
    message: heartBeatMessage,
  },
});

watchEffect(() => {
  console.log('received:', data.value);
});

watchEffect(() => {
  console.log('status:', status.value);
});

function submitVote() {
  send('new vote!');
  // TODO: send selectedOption to backend
  router.push(`/watch/${voteId.value}`);
}
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <p class="text-bold">{{ title }}</p>
    <div class="vote-wrapper">
      <label class="option-wrapper">
        <span>Ja</span>
        <input
          v-model="selectedOption"
          name="vote"
          type="radio"
          value="agree"
        />
      </label>
      <label class="option-wrapper">
        <span>Nein</span>
        <input
          v-model="selectedOption"
          name="vote"
          type="radio"
          value="disagree"
        />
      </label>
      <label class="option-wrapper">
        <span>Enthaltung</span>
        <input
          v-model="selectedOption"
          name="vote"
          type="radio"
          value="abstain"
        />
      </label>
    </div>
    <button
      :disabled="!selectedOption"
      @click="submitVote"
    >
      Abschicken
    </button>
  </article>
</template>

<style scoped>
.vote-wrapper {
  display: flex;
  gap: 3rem;
  margin-block-end: 1rem;

  .option-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;

    input {
      margin: 0;
    }
  }
}
</style>
