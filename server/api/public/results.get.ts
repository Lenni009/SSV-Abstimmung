import { getClosedVotes } from '@@/server/db/queries';
import { pageSize } from '#shared/variables/pagination';

export default defineEventHandler(async (event) => {
  const { userId } = event.context;
  const {
    offset = 0,
    searchText = '',
    board = '',
    date = '',
    myVotes = false,
  } = await getValidatedQuery(event, QueryObject.partial().parse);

  const closedVotesResponse = await getClosedVotes(searchText, board, date || undefined, myVotes, userId);
  const closedVotes = VoteObject.array().parse(closedVotesResponse);

  const totalVotes = closedVotes.length;
  const votes = closedVotes.slice(offset, offset + pageSize);
  return { totalVotes, votes };
});
