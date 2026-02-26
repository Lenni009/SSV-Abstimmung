import { createVote } from '../db/inserts';
import { errors } from '../variables/errors';
import { getUserIdFromEmailHash } from '../db/queries';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const [body, userId] = await Promise.all([
    readValidatedBody(event, VoteCreationRequest.parse),
    getUserIdFromEmailHash(emailHash),
  ]);

  if (!userId) throw errors.notFound;
  if (body.isPersonVote && body.candidates.length < 1) throw errors.badRequest;

  const voteId = await createVote(body, userId);
  return { id: voteId };
});
