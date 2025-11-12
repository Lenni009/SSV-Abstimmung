import { getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { loggedIn: isLoggedIn } = useUserSession();
  if (!isLoggedIn) {
    return navigateTo('/auth/keycloak');
  }
  const { id: voteId } = Id.parse(to.params);
  const isVoteCreator = await getUserVoteData(voteId);

  if (isVoteCreator?.hasVoted) {
    return navigateTo(`/watch/${voteId}`);
  }
});
