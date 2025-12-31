import { getPublishedStatus, getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { loggedIn: isLoggedIn } = useUserSession();
  const [{ data: publishedStatus }, { data: userData, refresh }] = await Promise.all([
    getPublishedStatus(voteId),
    getUserVoteData(voteId, { immediate: false }),
  ]);

  if (isLoggedIn.value) await refresh();

  if (userData.value?.isCreator && !publishedStatus.value?.isPublished) {
    return navigateTo(`/results/${voteId}`, { replace: true });
  }
});
