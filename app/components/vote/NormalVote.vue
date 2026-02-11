<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { LooseNormalVoteSubmission } from '#shared/types/vote';
import SubmitButton from './SubmitButton.vue';
import type { ValueOf } from '#shared/types/utility';
import VoteHeader from './VoteHeader.vue';
import type { VoteProps } from '~/types/voteMeta';
// oxlint-disable-next-line typescript/consistent-type-imports used in template, oxlint doesn't parse templates yet
import { voteOptions } from '#shared/variables/voteOptions';

defineProps<VoteProps>();

const emit = defineEmits(['submit']);

const selectedOption = ref<ValueOf<typeof voteOptions>>();

const voteSubmission: LooseNormalVoteSubmission = reactive({
  voteType: 'normal',
  vote: selectedOption,
});
</script>

<template>
  <article>
    <h2>Abstimmung</h2>
    <VoteHeader
      :description
      :title
    />
    <div class="vote-wrapper">
      <label
        v-for="option in voteOptions"
        :key="option"
        class="option-wrapper"
      >
        <span>{{ option }}</span>
        <input
          v-model="selectedOption"
          :value="option"
          class="m-0"
          name="vote"
          type="radio"
        />
      </label>
    </div>
    <SubmitButton
      :disabled="!selectedOption"
      :vote-submission
      @submit="emit('submit')"
    />
  </article>
</template>

<style scoped>
.vote-wrapper {
  display: flex;
  gap: 1rem 3rem;
  margin-block-end: 1rem;

  .option-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
  }
}
</style>
