export default defineNuxtRouteMiddleware(async (to) => {
  if ('id' in to.params) {
    const { id: voteId } = Id.parse(to.params);

    try {
      const isDeleted = await $fetch(`/api/public/delete/${voteId}`);

      if (isDeleted) {
        return abortNavigation();
      }
    } catch (e) {
      console.error(e);
    }
  }
});
