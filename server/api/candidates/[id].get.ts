import { getCandidates, getUserEntitlementStatus, getVoteMeta } from '#server/db/queries';
import { errors } from '#server/variables/errors';

export default defineEventHandler(async (event) => {
  const { emailHash } = event.context;
  if (!emailHash || typeof emailHash !== 'string') throw errors.unauthorized;

  const { id: voteId } = await getValidatedRouterParams(event, Id.parse);

  const [isEntitled, voteMeta, candidates] = await Promise.all([
    getUserEntitlementStatus(voteId, emailHash),
    getVoteMeta(voteId),
    getCandidates(voteId),
  ]);
  if (!voteMeta || voteMeta.isDeleted) throw errors.notFound;

  // principle of least privilege: Request is refused, if any of these is true:
  // not started yet (why would the candidates be needed?)
  // already closed (why would the candidates be needed?)
  // started and person is not entitled (you can't see them anyway, why would you need access)
  if (!voteMeta.hasStarted || voteMeta.isClosed || (voteMeta.hasStarted && !isEntitled)) throw errors.forbidden;

  return candidates;
});
