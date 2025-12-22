import { getPublishedStatus, getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const [{ data: isPublished }, { data: userData }] = await Promise.all([
    getPublishedStatus(voteId),
    getUserVoteData(voteId),
  ]);

  // creator can access this route regardless of publish status
  if (!userData.value?.isCreator && !isPublished.value) {
    return navigateTo(`/await-results/${voteId}`);
  }
});
