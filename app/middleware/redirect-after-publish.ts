import { getPublishedStatus } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: isPublished } = await getPublishedStatus(voteId);

  if (isPublished.value) {
    return navigateTo(`/results/${voteId}`, { replace: true });
  }
});
