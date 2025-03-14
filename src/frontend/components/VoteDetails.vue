<script setup lang="ts">
import type { VoteResults } from '@/shared/types/results';
import { computed } from 'vue';

const props = defineProps<VoteResults>();

const isPersonVote = computed(() => props.isPersonVote);

// You may be wondering: What is this for?! I hate this!
// You're totally right. This depends heavily on the order of items in the sortedVoteDetails variable in Results.vue and the generateDetailItem() function in the backend/datatransform file.
// When this was written, the expected order was as follows: [userIndex, userName, hasVoted, vote]
const voteMapping = computed(() => props.voteDetails?.map((item) => Object.values(item).flat().slice(1)));
</script>

<template>
  <article>
    <h3>{{ isSecret ? 'Anwesende Stimmberechtigte' : 'Details' }}</h3>
    <div class="overflow-auto">
      <table class="striped">
        <thead>
          <tr>
            <th>Name</th>
            <template v-if="!isSecret">
              <th>Stimme</th>
              <template v-if="isPersonVote">
                <th>Stimme</th>
                <th>Stimme</th>
              </template>
            </template>
          </tr>
        </thead>
        <tbody v-if="!isSecret">
          <tr
            v-if="!isPersonVote"
            v-for="[userName, hasVoted, vote] in voteMapping"
          >
            <td>
              <span>{{ userName }}</span>
              <span
                v-if="!hasVoted"
                class="text-italic not-voted"
                >(nicht abgestimmt)</span
              >
            </td>
            <td>{{ vote }}</td>
          </tr>
          <tr
            v-else
            v-for="[userName, hasVoted, vote0, vote1, vote2] in voteMapping"
          >
            <td>
              <span>{{ userName }}</span>
              <span
                v-if="!hasVoted"
                class="text-italic not-voted"
                >(nicht abgestimmt)</span
              >
            </td>
            <td>{{ vote0 }}</td>
            <td>{{ vote1 }}</td>
            <td>{{ vote2 }}</td>
          </tr>
        </tbody>
        <tbody v-else>
          <tr v-for="{ userName } in presentPeople">
            <td>{{ userName }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </article>
</template>

<style scoped>
.not-voted {
  margin-inline-start: 0.25rem;
}
</style>
