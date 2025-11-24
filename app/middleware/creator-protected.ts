import { getUserVoteData } from '~/utils/api';

export default defineNuxtRouteMiddleware(async (to) => {
  const { id: voteId } = Id.parse(to.params);
  const { data: userVoteData } = await getUserVoteData(voteId);

  if (!userVoteData?.value?.isCreator) {
    return abortNavigation();
  }
});
