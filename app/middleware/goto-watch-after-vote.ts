import { getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: isVoteCreator } = await getUserVoteData(voteId);

  if (isVoteCreator?.value?.hasVoted) {
    return navigateTo(`/watch/${voteId}`, { replace: true });
  }
});
