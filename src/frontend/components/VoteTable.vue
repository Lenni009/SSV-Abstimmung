<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { availableBoards } from '../variables/boards';
import { buildApiPath } from '../helpers/api';
import { formatTimestamp } from '../helpers/time';
import { refDebounced, useOffsetPagination, useBreakpoints } from '@vueuse/core';
import { pageSize } from '../../shared/variables/pagination';
import type { VoteObject } from '@/shared/types/contracts';
import { useAuthState } from '../composables/useAuthState';
import { useToast } from 'vue-toastification';
import { isObject } from '../typeGuards/isObject';
import { isVoteObject } from '../typeGuards/vote';
import { errorMessages } from '../variables/toastMessages';

const breakpoints = useBreakpoints({
  tablet: 768,
});

const activeBreakpoint = breakpoints.active();
const isMobile = computed(() => !activeBreakpoint.value);

const toast = useToast();
const { isLoggedIn } = useAuthState();

const votes = ref<VoteObject[]>([]);
const totalAmountOfVotes = ref(0);

const { currentPage, isFirstPage, isLastPage, prev, next } = useOffsetPagination({
  total: totalAmountOfVotes,
  page: 1,
  pageSize: pageSize,
});

const offset = computed(() => (currentPage.value - 1) * pageSize);

const rawSearchText = ref('');
const debouncedSearchText = refDebounced(rawSearchText, 500); // NoSonar 500ms debounce time

const filter = reactive({
  searchText: debouncedSearchText,
  board: '',
  date: '',
  myVotes: false,
});

async function getPastVotes() {
  const queryObject = {
    offset: offset.value,
    searchText: filter.searchText,
    board: filter.board,
    date: filter.date ? new Date(filter.date).getTime() : '',
    myVotes: (isLoggedIn.value && filter.myVotes) || '',
  };

  const queryString = Object.entries(queryObject)
    .map((item) => item.join('='))
    .join('&');

  const pastVoteResponse = await fetch(buildApiPath(`/results?${queryString}`), {
    credentials: 'include',
  });

  if (pastVoteResponse.statusText !== 'OK') {
    toast.error(errorMessages.multiVoteLoadFailed);
    return;
  }

  const pastVotes: unknown = await pastVoteResponse.json();
  // I tried to break this up into multiple constants, but TS wouldn't narrow the type for some reason
  if (
    !isObject(pastVotes) ||
    !('totalVotes' in pastVotes) ||
    typeof pastVotes.totalVotes !== 'number' ||
    !('votes' in pastVotes) ||
    !Array.isArray(pastVotes.votes) ||
    !pastVotes.votes.every(isVoteObject)
  )
    return;
  votes.value = pastVotes.votes; // VoteObject[]
  totalAmountOfVotes.value = pastVotes.totalVotes; // number
}

watch([offset, filter], getPastVotes, { immediate: true });

const lastPage = computed(() => Math.ceil(totalAmountOfVotes.value / pageSize));
</script>

<template>
  <article>
    <h2>Vergangene Abstimmungen</h2>
    <component :is="isMobile ? 'details' : 'div'">
      <summary
        v-if="isMobile"
        class="outline"
        role="button"
      >
        Filter
      </summary>
      <div class="filter">
        <search>
          <input
            v-model.trim="rawSearchText"
            placeholder="Durchsuchen"
            type="search"
          />
        </search>
        <div>
          <select v-model="filter.board">
            <option
              value=""
              class="text-italic"
            >
              Gremium auswählen
            </option>
            <option
              v-for="board in availableBoards"
              :value="board"
            >
              {{ board }}
            </option>
          </select>
        </div>
        <div>
          <input
            v-model="filter.date"
            type="date"
          />
        </div>
        <label v-if="isLoggedIn">
          <input
            v-model="filter.myVotes"
            type="checkbox"
          />
          <span>Meine Abstimmungen</span>
        </label>
      </div>
    </component>

    <div class="overflow-auto">
      <table class="striped">
        <thead>
          <tr>
            <th>Titel</th>
            <th>Gremium</th>
            <th>Datum</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="vote in votes"
            :key="vote.id"
          >
            <td>
              <RouterLink :to="`/results/${vote.id}`">{{ vote.title }}</RouterLink>
            </td>
            <td>{{ vote.board }}</td>
            <td>{{ formatTimestamp(vote.timestamp) }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="pagination">
      <button
        :disabled="isFirstPage"
        class="outline"
        @click="prev"
      >
        &lt;
      </button>
      <template v-if="!isFirstPage">
        <button
          class="outline"
          @click="currentPage = 1"
        >
          1
        </button>
        <div v-if="currentPage - 1 !== 1">...</div>
      </template>
      <button>{{ currentPage }}</button>
      <template v-if="!isLastPage">
        <div v-if="currentPage + 1 !== lastPage">...</div>
        <button
          class="outline"
          @click="currentPage = lastPage"
        >
          {{ lastPage }}
        </button>
      </template>
      <button
        :disabled="isLastPage"
        class="outline"
        @click="next"
      >
        &gt;
      </button>
    </div>
    <p class="text-center">
      Ergebnisse {{ (currentPage - 1) * pageSize + 1 }} - {{ Math.min(currentPage * pageSize, totalAmountOfVotes) }} von
      {{ totalAmountOfVotes }}
    </p>
  </article>
</template>

<style scoped>
.filter {
  display: flex;
  gap: 1rem;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  margin-block-end: var(--pico-spacing);

  & > :not(:has(input[type='checkbox'])) {
    flex-grow: 1;
  }

  * {
    margin-block-end: 0;
  }
}

.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: baseline;
  gap: 0.5rem;

  .outline:hover {
    background-color: var(--pico-primary-hover-background);
    color: var(--pico-primary-inverse);
    border: 1px solid transparent;
  }
}
</style>
