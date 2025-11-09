import { useToNumber } from '@vueuse/core';

export function useVoteId() {
  const route = useRoute();

  const routeId = route.params.id;
  const voteId = useToNumber(!routeId || Array.isArray(routeId) ? 0 : routeId, { method: 'parseInt', nanToZero: true });

  return { voteId };
}
