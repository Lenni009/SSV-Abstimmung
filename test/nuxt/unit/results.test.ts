import { describe, expect, it } from 'vitest';
import { generateNumberResults } from '#server/utils/dataTransform';

// server/utils/dataTransform
describe('generateNumberResults', () => {
  const testingObjects: [PersonVote[], Record<string, number>][] = [
    [
      [
        {
          userId: null,
          userPublicId: null,
          vote0: 'ja',
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'enthaltung',
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'ja',
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'nein',
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'ja',
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'nein',
          vote1: null,
          vote2: null,
        },
      ],
      { ja: 3, enthaltung: 1, nein: 2 },
    ],
    [
      [
        {
          userId: null,
          userPublicId: null,
          vote0: 'a',
          vote1: 'b',
          vote2: 'a',
        },
        {
          userId: null,
          userPublicId: null,
          vote0: null,
          vote1: null,
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'c',
          vote1: 'b',
          vote2: 'a',
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'c',
          vote1: 'a',
          vote2: null,
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'b',
          vote1: null,
          vote2: 'a',
        },
        {
          userId: null,
          userPublicId: null,
          vote0: 'a',
          vote1: 'a',
          vote2: 'a',
        },
      ],
      { a: 8, b: 3, c: 2 },
    ],
  ];

  it.for(testingObjects)('generateNumberResults', ([votes, expectedOutput]) => {
    const numberResults = generateNumberResults(votes);
    const resultsJson = JSON.stringify(numberResults);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(resultsJson).toBe(expectedJson);
  });
});

describe('convertToPersonVoteStructure', () => {
  it.todo('convertToPersonVoteStructure');
});

describe('', () => {
  it.todo('generateDetailItem');

  // server/utils/result
  it.todo('generateVoteResult');
  it.todo('getVoteResultData');
});
