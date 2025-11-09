import { useToNumber } from '@vueuse/core';
import { useRoute } from 'vue-router';

export function useVoteId() {
  const route = useRoute();

  const routeId = route.params.id;
  const voteId = useToNumber(Array.isArray(routeId) ? 0 : routeId, { method: 'parseInt', nanToZero: true });

  return { voteId };
}
