import { computed } from 'vue';
import { useRoute } from 'vue-router';

export function useVoteId() {
  const route = useRoute();

  const voteId = computed(() => {
    const id = route.params.id;
    if (typeof id === 'string' && !isNaN(parseInt(id)) && parseInt(id) > 0) return id;
    throw new Error('route id is not a valid string/number');
  });

  return { voteId };
}
