<script setup lang="ts">
import type { QueryObject } from '#shared/types/voteList';
import type { VoteObject } from '#shared/types/vote';
import { availableBoards } from '#shared/variables/boards';
import { errorMessages } from '@/variables/toastMessages';
import { pageSize } from '#shared/variables/pagination';
import { timestampToDate } from '@/utils/time';
import { useToast } from 'vue-toastification';

const breakpoints = useBreakpoints({
  tablet: 768,
});

const activeBreakpoint = breakpoints.active();
const isMobile = computed(() => !activeBreakpoint.value);

const toast = useToast();
const { loggedIn: isLoggedIn } = useUserSession();

const votes = ref<VoteObject[]>([]);
const totalAmountOfVotes = ref(0);

const { currentPage, isFirstPage, isLastPage, prev, next } = useOffsetPagination({
  total: totalAmountOfVotes,
  page: 1,
  pageSize: pageSize,
});

const offset = computed(() => (currentPage.value - 1) * pageSize);

const rawSearchText = ref('');
// oxlint-disable-next-line no-magic-numbers
const debouncedSearchText = refDebounced(rawSearchText, 500); // NoSonar 500ms debounce time

const filter = reactive({
  searchText: debouncedSearchText,
  board: '',
  date: '',
  myVotes: false,
});

const queryObject: QueryObject = reactiveComputed(() => ({
  offset,
  searchText: filter.searchText,
  board: filter.board,
  date: filter.date ? new Date(filter.date).getTime() : '',
  myVotes: isLoggedIn.value && filter.myVotes,
}));

const { data: pastResults } = await useFetch('/api/public/results', { query: queryObject });

watchEffect(() => {
  if (!pastResults.value) {
    toast.error(errorMessages.multiVoteLoadFailed);
    return;
  }

  votes.value = pastResults.value.votes; // VoteObject[]
  totalAmountOfVotes.value = pastResults.value.totalVotes; // number
});

const lastPage = computed(() => Math.ceil(totalAmountOfVotes.value / pageSize));
</script>

<template>
  <article>
    <h2 id="pastVotes">Vergangene Abstimmungen</h2>
    <ClientOnly>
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
              autocomplete="off"
              placeholder="Durchsuchen"
              type="search"
            />
          </search>
          <div>
            <select
              v-model="filter.board"
              aria-label="Nach Gremium filtern"
            >
              <option
                class="text-italic"
                value=""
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
              aria-label="Nach Datum filtern"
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
    </ClientOnly>

    <div class="overflow-auto">
      <table
        aria-labelledby="pastVotes"
        class="striped"
      >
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
              <NuxtLink :to="`/results/${vote.id}`">{{ vote.title }}</NuxtLink>
            </td>
            <td>{{ vote.board }}</td>
            <td>
              <NuxtTime :datetime="timestampToDate(vote.timestamp)" />
            </td>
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
    <p class="text-center m-0">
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
  margin-block-start: 1rem;

  .outline:hover {
    background-color: var(--pico-primary-hover-background);
    color: var(--pico-primary-inverse);
    border: 1px solid transparent;
  }
}
</style>
