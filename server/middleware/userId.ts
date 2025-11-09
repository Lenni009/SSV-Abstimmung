import { getServerSession } from '#auth';

export default defineEventHandler(async (event) => {
  const session = await getServerSession(event);

  // if (session?.user?.email) {
  //   const userId = generateUserId(session.user.email);
  //   event.context.userId = userId;
  // }
});
