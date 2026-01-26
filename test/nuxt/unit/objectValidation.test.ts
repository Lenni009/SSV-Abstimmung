import { it, describe, expect } from 'vitest';
import type { VoteResults } from '~/types/voteMeta';
import { cleanVoteResults, cleanVoteResultsResponse } from '#shared/utils/result';
import type { VoteResultsResponse } from '#imports';

// this technically tests library code, which should not happen, but a big security part of the app depends on it
describe('cleanVoteResults', () => {
  it('should return properties in the correct order', () => {
    const input: VoteResults = {
      hasStarted: true,
      isSecret: true,
      isJoinEnabled: true,
      title: 'test',
      isPersonVote: true,
      isClosed: true,
      id: 1,
      description: 'test',
      createdBy: {
        isNameChanged: true,
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        userName: 'hello',
      },
      board: 'test',
      autoAbstainAmount: 4,
      createdAt: 3,
      presentPeople: [
        {
          userName: 'hello',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          isNameChanged: true,
        },
      ],
      voteDetails: [
        {
          vote: ['hi', null, 'null'],
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          hasVoted: true,
          isNameChanged: true,
          userName: 'hello',
        },
      ],
      voteNumbers: {
        test: 5,
      },
    };
    const expectedOutput: VoteResults = {
      id: 1,
      title: 'test',
      description: 'test',
      board: 'test',
      isPersonVote: true,
      isSecret: true,
      isJoinEnabled: true,
      hasStarted: true,
      isClosed: true,
      createdBy: {
        userName: 'hello',
        isNameChanged: true,
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
      },
      createdAt: 3,
      presentPeople: [
        {
          userName: 'hello',
          isNameChanged: true,
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        },
      ],
      autoAbstainAmount: 4,
      voteNumbers: {
        test: 5,
      },
      voteDetails: [
        {
          userName: 'hello',
          isNameChanged: true,
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          hasVoted: true,
          vote: ['hi', null, 'null'],
        },
      ],
    };
    const sortedObj = cleanVoteResults(input);
    const sortedObjString = JSON.stringify(sortedObj);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(sortedObjString).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const input: VoteResults = {
      hasStarted: true,
      isSecret: true,
      isJoinEnabled: true,
      title: 'test',
      isPersonVote: true,
      isClosed: true,
      id: 1,
      description: 'test',
      createdBy: {
        isNameChanged: true,
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        userName: 'hello',
      },
      board: 'test',
      autoAbstainAmount: 4,
      createdAt: 3,
      presentPeople: [
        {
          userName: 'hello',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          isNameChanged: true,
        },
      ],
      voteDetails: [
        {
          vote: ['hi', null, 'null'],
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          hasVoted: true,
          isNameChanged: true,
          userName: 'hello',
        },
      ],
      voteNumbers: {
        test: 5,
      },
    };

    const originalJson = JSON.stringify(input);

    cleanVoteResultsResponse(input);

    const postSortJson = JSON.stringify(input);

    expect(originalJson).toBe(postSortJson);
  });
});

describe('cleanVoteResultsResponse', () => {
  it('should return properties in the correct order', () => {
    const input: VoteResultsResponse = {
      voteDetails: [
        {
          vote: ['abc', null, 'null'],
          isNameChanged: true,
          hasVoted: true,
          userName: 'baum',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        },
      ],
      voteNumbers: { baum: 6 },
      presentPeople: [
        {
          userName: 'hi',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          isNameChanged: true,
        },
      ],
      autoAbstainAmount: 4,
    };
    const expectedOutput: VoteResultsResponse = {
      presentPeople: [
        {
          userName: 'hi',
          isNameChanged: true,
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        },
      ],
      autoAbstainAmount: 4,
      voteNumbers: { baum: 6 },
      voteDetails: [
        {
          userName: 'baum',
          isNameChanged: true,
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          hasVoted: true,
          vote: ['abc', null, 'null'],
        },
      ],
    };

    const sortedObj = cleanVoteResultsResponse(input);
    const sortedObjString = JSON.stringify(sortedObj);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(sortedObjString).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const input: VoteResultsResponse = {
      voteDetails: [
        {
          vote: ['abc', null, 'null'],
          isNameChanged: true,
          hasVoted: true,
          userName: 'baum',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        },
      ],
      voteNumbers: { baum: 6 },
      presentPeople: [
        {
          userName: 'hi',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          isNameChanged: true,
        },
      ],
      autoAbstainAmount: 4,
    };

    const originalJson = JSON.stringify(input);

    cleanVoteResultsResponse(input);

    const postSortJson = JSON.stringify(input);

    expect(originalJson).toBe(postSortJson);
  });
});
