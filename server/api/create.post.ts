import { createVote } from '../db/queries';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  if (!userId) throw errors.Unauthorized;

  const body = await readValidatedBody(event, VoteCreationRequest.parse);

  if (body.isPersonVote && body.candidates.length < 1) return errors['Bad Request'];

  const voteId = await createVote(body, userId);
  return { id: voteId };
});
