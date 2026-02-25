import { createVote, getUserIdFromEmailHash } from '../db/queries';
import { errors } from '../variables/errors';

export default defineEventHandler(async (event) => {
  const { userId: emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.Unauthorized;

  const [body, userId] = await Promise.all([
    readValidatedBody(event, VoteCreationRequest.parse),
    getUserIdFromEmailHash(emailHash),
  ]);

  if (!userId) throw errors['Not Found'];
  if (body.isPersonVote && body.candidates.length < 1) throw errors['Bad Request'];

  const voteId = await createVote(body, userId);
  return { id: voteId };
});
