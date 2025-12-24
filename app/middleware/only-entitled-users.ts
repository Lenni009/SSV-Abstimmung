import { getEntitlementStatus, getVoteMeta } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);

  const [{ data: entitlementStatus }, { data: voteMeta }] = await Promise.all([
    getEntitlementStatus(voteId),
    getVoteMeta(voteId),
  ]);

  if (!entitlementStatus.value?.isEntitled && voteMeta.value?.hasStarted) {
    return navigateTo(`/watch/${voteId}`, { replace: true });
  }
});
