import { getVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: isVoteCreator, isEntitled } = await getVoteData(voteId);

  if (!isEntitled.value && isVoteCreator?.value?.hasStarted) {
    return navigateTo(`/watch/${voteId}`, { replace: true });
  }
});
