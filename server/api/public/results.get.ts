// oxlint-disable typescript/no-useless-default-assignment
import { getClosedVotes } from '#server/db/queries';
import { getEmailHash } from '#server/utils/validateEmailHash';
import { pageSize } from '#shared/variables/pagination';

export default defineEventHandler(async (event) => {
  const { emailHash } = getEmailHash(event.context);
  const {
    offset = 0,
    searchText = '',
    board = '',
    date = '',
    myVotes = false,
  } = await getValidatedQuery(event, QueryObject.parse);

  const closedVotes = await getClosedVotes(searchText, board, date || 0, myVotes, emailHash);

  const totalVotes = closedVotes.length;
  const votes = closedVotes.slice(offset, offset + pageSize);
  return { totalVotes, votes };
});
