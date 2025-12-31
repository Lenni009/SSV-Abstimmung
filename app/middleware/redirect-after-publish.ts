import { getPublishedStatus } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: publishedStatus } = await getPublishedStatus(voteId);

  if (publishedStatus.value?.isPublished) {
    return navigateTo(`/results/${voteId}`, { replace: true });
  }
});
