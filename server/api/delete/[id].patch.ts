import { getUserVoteCreatorStatus, getVoteActiveStatus, markVoteAsDeleted } from '~~/server/db';
import { errors } from '~~/server/variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isVoteCreator, voteActiveStatus] = await Promise.all([
    getUserVoteCreatorStatus(voteId, userId),
    getVoteActiveStatus(voteId),
  ]);

  if (!voteActiveStatus) throw errors['Not Found'];
  const voteInProcess = voteActiveStatus.hasStarted && !voteActiveStatus.isClosed;
  if (!isVoteCreator || voteInProcess) throw errors.Forbidden;

  await markVoteAsDeleted(voteId);
});
