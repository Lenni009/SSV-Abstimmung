<script setup lang="ts">
import type { VoteResultsResponse } from '@/shared/types/results';
import { computed } from 'vue';

const props = defineProps<VoteResultsResponse>();

const isPersonVote = computed(() => props.isPersonVote);

const voteMapping = computed(() => props.voteDetails?.map((item) => Object.values(item).flat()));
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
            v-for="[userId, hasVoted, vote] in voteMapping"
          >
            <td>
              <span>{{ userId }}</span>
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
            v-for="[userId, hasVoted, vote0, vote1, vote2] in voteMapping"
          >
            <td>
              <span>{{ userId }}</span>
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
          <tr v-for="person in presentPeople">
            <td>{{ person }}</td>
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
