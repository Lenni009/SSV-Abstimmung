import { getClosedVotes } from '~~/server/db';
import { pageSize } from '#shared/variables/pagination';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  const { offset, searchText, board, date, myVotes } = await getValidatedQuery(event, QueryObject.parse);

  const closedVotesResponse = await getClosedVotes(searchText, board, date || undefined, myVotes, userId);
  const closedVotes = VoteObject.array().parse(closedVotesResponse);

  const totalVotes = closedVotes.length;
  const votes = closedVotes.slice(offset, offset + pageSize);
  return { totalVotes, votes };
});
