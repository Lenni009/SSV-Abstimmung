import { getVoteMeta } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { data } = Id.safeParse(to.params);
  if (data) {
    const { id: voteId } = data;

    const voteMeta = getVoteMeta(voteId, { showToast: false });

    if (!voteMeta) {
      return abortNavigation();
    }
  }
});
