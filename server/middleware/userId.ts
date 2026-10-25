export default defineEventHandler(async (event) => {
  const session = await getUserSession(event);

  const emailHash = session?.user?.emailHash;

  if (emailHash) {
    event.context.emailHash = emailHash;
  }
});
