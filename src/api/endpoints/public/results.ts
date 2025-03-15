import { Elysia } from 'elysia';
import {
  getAutoAbstainVoters,
  getCandidates,
  getClosedVotes,
  getEntitledPeople,
  getNormalVoteResults,
  getPersonVoteResults,
  getVoteMeta,
} from '../../db';
import { convertToPersonVoteStructure, generateDetailItem, generateNumberResults } from '../../helpers/dataTransform';
import { voteOptions } from '@/shared/variables/voteOptions';
import { VoteObject, type PersonVoteWithIndex } from '@/shared/types/vote';
import type { VoteResultsResponse } from '@/shared/types/results';
import { QueryObject } from '@/shared/types/voteList';
import { TypeBox } from '@sinclair/typemap';
import { Id } from '@/shared/types/id';
import { pageSize } from '@/shared/variables/pagination';
import { bearer } from '@elysiajs/bearer';
import { getUserIdFromToken } from '@/api/helpers/userId';

export const resultsEndpoints = new Elysia({ name: 'results' })
  .use(bearer())
  // get vote result for a single voteId
  .get(
    '/result/:id',
    async ({ params: { id: voteId }, error }) => {
      const [voteMetaData, autoAbstainVoters, presentPeople] = await Promise.all([
        getVoteMeta(voteId),
        getAutoAbstainVoters(voteId),
        getEntitledPeople(voteId),
      ]);

      if (!voteMetaData) return error('Not Found');

      const { isSecret, isPersonVote, isClosed } = voteMetaData;

      if (!isClosed) return error('Forbidden');

      if (isPersonVote) {
        const [candidates, personVoteResults] = await Promise.all([
          getCandidates(voteId),
          getPersonVoteResults(voteId),
        ]);
        return generateVoteData(personVoteResults, candidates);
      } else {
        const normalVoteResults = await getNormalVoteResults(voteId);
        const transformedNormalVoteResults = normalVoteResults.map(convertToPersonVoteStructure);
        return generateVoteData(transformedNormalVoteResults, Object.values(voteOptions));
      }

      function generateVoteData(voteResults: PersonVoteWithIndex[], votingOptions: string[]): VoteResultsResponse {
        const voteNumbers = generateNumberResults(voteResults);

        for (const option of votingOptions) {
          voteNumbers[option] ??= 0;
        }

        const voteData: VoteResultsResponse = {
          presentPeople,
          autoAbstainAmount: autoAbstainVoters.length,
          voteNumbers: voteNumbers,
        };

        if (!isSecret) {
          const autoAbstainVoterNames = autoAbstainVoters.map(({ userName }) => userName);
          const voteDetails = voteResults.map((vote) => generateDetailItem(vote, autoAbstainVoterNames));
          voteData.voteDetails = voteDetails;
        }

        return voteData;
      }
    },
    {
      params: TypeBox(Id),
    }
  )
  // get all closed votes (for dashboard table)
  .get(
    '/results',
    async ({ query: { offset, searchText, board, date, myVotes }, bearer }) => {
      const userId = getUserIdFromToken(bearer);
      const closedVotesResponse = await getClosedVotes(searchText, board, date || undefined, myVotes, userId);
      const closedVotes = VoteObject.array().parse(closedVotesResponse);

      const totalVotes = closedVotes.length;
      const votes = closedVotes.slice(offset, offset + pageSize + 1);
      return { totalVotes, votes };
    },
    {
      query: TypeBox(QueryObject),
    }
  );
