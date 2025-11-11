export default defineEventHandler(async (event) => {
  const session = await getUserSession(event);

  const userId = session?.user?.userId;

  if (userId) {
    event.context.userId = userId;
  }
});
