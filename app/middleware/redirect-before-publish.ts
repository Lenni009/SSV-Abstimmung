import { getPublishedStatus, getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { loggedIn: isLoggedIn } = useUserSession();
  const [{ data: publishedStatus }, { data: userData, refresh }] = await Promise.all([
    getPublishedStatus(voteId),
    getUserVoteData(voteId, { immediate: false }),
  ]);

  if (isLoggedIn.value) await refresh();

  // creator can access this route regardless of publish status
  if (!userData.value?.isCreator && !publishedStatus.value?.isPublished) {
    return navigateTo(`/await-results/${voteId}`, { replace: true });
  }
});
