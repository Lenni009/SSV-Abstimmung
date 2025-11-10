import { getServerSession } from '#auth';
import { hashStringToHex } from '#shared/utils/hash';

export default defineEventHandler(async (event) => {
  const session = await getServerSession(event);

  if (session?.user?.email) {
    const userId = await hashStringToHex(session.user.email);
    event.context.userId = userId;
  }
});
