<script setup lang="ts">
import type { Candidate } from '@/types/candidate';
import Explanation from '../shared/Explanation.vue';
import ExplanationHeader from '../shared/ExplanationHeader.vue';
import type { PersonVoteSubmission } from '#shared/types/vote';
import SubmitButton from './SubmitButton.vue';
import VoteHeader from './VoteHeader.vue';
import type { VoteProps } from '@/types/voteMeta';
import { amountOfValidVotes } from '#shared/variables/vote';
import { getCandidates } from '@/utils/api';
import { randomiseArray } from '@/utils/randomiseArray';

const props = defineProps<VoteProps>();

interface VoteBox extends Candidate {
  index: number;
  isChecked: boolean;
}

const emit = defineEmits(['submit']);

const { voteId } = useVoteId();

const { data: fetchedCandidates } = await getCandidates(voteId.value);
const candidates = computed(() => fetchedCandidates.value ?? []);

const shuffledCandidates = computed(() => randomiseArray([...candidates.value]));

const voteBoxes = useArrayMap(shuffledCandidates, (candidate) => ({
  name: candidate.name,
  // using "reactive" here is kinda fucked up, but it works
  boxes: Array.from(
    { length: amountOfValidVotes },
    (_v, i): VoteBox => reactive({ ...candidate, index: i, isChecked: false }),
  ),
}));

const flatVoteBoxes = computed(() => voteBoxes.value.flatMap((item) => item.boxes));

const checkedBoxes = useArrayFilter(flatVoteBoxes, (item) => item.isChecked);
const selectedCandidateIds = useArrayMap(checkedBoxes, (item) => item.id);

const amountOfCheckedBoxes = computed(() => checkedBoxes.value.length);
const disableBoxes = computed(() => amountOfCheckedBoxes.value >= amountOfValidVotes);

const voteData = computed(() => {
  const nullArray = Array.from({ length: amountOfValidVotes }, () => null);
  const validVotes = [...selectedCandidateIds.value, ...nullArray].slice(0, amountOfValidVotes);
  return validVotes;
});

const voteSubmission: PersonVoteSubmission = reactive({
  voteType: 'person',
  votes: voteData,
});

function fillBoxes(boxes: VoteBox[], index: number) {
  // return if clicked box goes from checked -> unchecked state (don't want to check boxes when unchecking one)
  if (boxes[index]?.isChecked) return;

  // check all boxes up to (but excluding) the box that was clicked
  for (let i = 0; i < index; i++) {
    // make sure no more than amountOfValidVotes boxes are checked at a time. -1 to account for the actually clicked box that is handled by Vue
    if (amountOfCheckedBoxes.value >= amountOfValidVotes - 1) break;

    const box = boxes.at(i);
    if (box) box.isChecked = true;
  }
}
</script>

<template>
  <article>
    <ExplanationHeader>
      <h2>Abstimmung</h2>
      <Explanation title="Personenwahl">
        <p>Bei einer Personenwahl hast du {{ amountOfValidVotes }} Stimmen.</p>
        <p>
          Diese Stimmen kannst du auf eine oder mehrere Person verteilen. Du kannst auch mehrere Stimmen an eine Person
          geben.
        </p>
        <p>Du kannst auch weniger als 3 Stimmen abgeben.</p>
        <p>
          Wenn nur eine Person zur Wahl steht, muss sie über die Hälfte der erreichbaren Stimmen bekommen um gewählt zu
          sein.
        </p>
        <p>Wenn mehrere Personen zur Wahl stehen, gewinnt die Person mit den meisten Stimmen.</p>
      </Explanation>
    </ExplanationHeader>
    <p>
      Du hast insgesamt <span class="text-bold">{{ amountOfValidVotes }}</span> Stimmen.
    </p>
    <article>
      <VoteHeader
        :description
        :title
      />
      <div class="ballot">
        <!-- sorting is random and therefore different between server and client -->
        <ClientOnly>
          <div
            v-for="{ name, boxes } in voteBoxes"
            :key="name"
            class="person-vote-section"
          >
            <div>{{ name }}</div>
            <div class="vote-boxes">
              <input
                v-for="box in boxes"
                v-model="box.isChecked"
                :disabled="disableBoxes && !box.isChecked"
                :key="box.index"
                type="checkbox"
                @click.shift="fillBoxes(boxes, box.index)"
              />
            </div>
          </div>
        </ClientOnly>
      </div>
    </article>
    <!-- make double sure that the button is rendered at the same time as the boxes -->
    <ClientOnly>
      <SubmitButton
        v-if="voteBoxes.length"
        :vote-submission
        @submit="emit('submit')"
      />
    </ClientOnly>
  </article>
</template>

<style scoped>
.ballot {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;

  .person-vote-section {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: end;

    .vote-boxes {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }
  }
}
</style>
