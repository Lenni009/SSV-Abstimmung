import { getVoteMeta } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: voteMeta } = await getVoteMeta(voteId);

  if (voteMeta?.value?.isClosed) {
    return navigateTo(`/await-results/${voteId}`, { replace: true });
  }
});
