<script setup lang="ts">
import type { VoteResults } from '@/shared/types/results';
import { amountOfValidVotes } from '@/shared/variables/vote';
import { computed } from 'vue';
import { booleanToLanguage } from '../../helpers/text';

const props = defineProps<VoteResults>();

const autoAbstainAmount = computed(() => props.autoAbstainAmount);
const options = computed(() => Object.keys(props.voteNumbers));
const isSinglePersonVote = computed(() => options.value.length === 1);

const potentialVotes = computed(() => props.presentPeople.length * amountOfValidVotes);
const actualVotes = computed<number>(() => props.voteNumbers[options.value[0]] ?? 0); // quite unsafe access, but should be fine
const isMoreThanHalf = computed(() => actualVotes.value > potentialVotes.value / 2);
const moreThanHalfText = computed(() => booleanToLanguage(isMoreThanHalf.value));

const voteResultData = computed(() => {
  if (!isSinglePersonVote.value) return props.voteNumbers;
  return {
    'Erhaltene Stimmen': actualVotes.value,
    'Erreichbare Stimmen': potentialVotes.value,
  };
});

const tableHeaderLabel = computed(() => {
  if (isSinglePersonVote.value) return options.value[0];
  return props.isPersonVote ? 'Name' : 'Option';
});
</script>

<template>
  <article class="section-wrapper">
    <h3 id="overview">Übersicht</h3>
    <div class="overflow-auto">
      <table
        aria-labelledby="overview"
        class="striped"
      >
        <thead>
          <tr>
            <th>{{ tableHeaderLabel }}</th>
            <th>Stimmen</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(votes, option) in voteResultData"
            :key="option"
          >
            <td>{{ option }}</td>
            <td>{{ votes }}</td>
          </tr>
          <tr v-if="!isPersonVote && autoAbstainAmount">
            <td>Davon automatische Enthaltungen (nicht abgestimmt)</td>
            <td>{{ autoAbstainAmount }}</td>
          </tr>
          <tr v-if="isSinglePersonVote">
            <td>Mehr als 50% erreicht</td>
            <td>{{ moreThanHalfText }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p
      v-if="isPersonVote && autoAbstainAmount"
      class="auto-abstain-amount"
    >
      Automatische Enthaltungen (nicht abgestimmt): {{ autoAbstainAmount }}
    </p>
  </article>
</template>

<style scoped>
.auto-abstain-amount {
  margin-block: 0.5rem 0;
}
</style>
