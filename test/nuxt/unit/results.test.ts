import { describe, expect, it } from 'vitest';
import { generateNumberResults, convertToPersonVoteStructure } from '#server/utils/dataTransform';

// server/utils/dataTransform
describe('generateNumberResults', () => {
  const testingObjects: [PersonVote[], Record<string, number>][] = [
    // normal vote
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
    // person vote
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
    // empty string should be the same as null
    [
      [
        {
          userId: null,
          userPublicId: null,
          vote0: '',
          vote1: '',
          vote2: '',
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
      ],
      { c: 1, b: 1, a: 1 },
    ],
    // empty input
    [[], {}],
  ];

  it.for(testingObjects)('generateNumberResults', ([votes, expectedOutput]) => {
    const numberResults = generateNumberResults(votes);
    const resultsJson = JSON.stringify(numberResults);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(resultsJson).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const input: PersonVote[] = [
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
    ];

    const originalJson = JSON.stringify(input);

    generateNumberResults(input);

    const postSortJson = JSON.stringify(input);

    expect(originalJson).toBe(postSortJson);
  });
});

describe('convertToPersonVoteStructure', () => {
  const testingObjects: [NormalVote, PersonVote][] = [
    // happy path
    [
      {
        userId: null,
        userPublicId: null,
        agree: true,
        disagree: false,
        abstain: false,
      },
      {
        userId: null,
        userPublicId: null,
        vote0: 'Ja',
        vote1: null,
        vote2: null,
      },
    ],
    // two true values (illegal, use first)
    [
      {
        userId: null,
        userPublicId: null,
        agree: false,
        disagree: true,
        abstain: true,
      },
      {
        userId: null,
        userPublicId: null,
        vote0: 'Nein',
        vote1: null,
        vote2: null,
      },
    ],
    // abstain
    [
      {
        userId: null,
        userPublicId: null,
        agree: false,
        disagree: false,
        abstain: true,
      },
      {
        userId: null,
        userPublicId: null,
        vote0: 'Enthaltung',
        vote1: null,
        vote2: null,
      },
    ],
    // no truthy values (illegal)
    [
      {
        userId: null,
        userPublicId: null,
        agree: false,
        disagree: false,
        abstain: false,
      },
      {
        userId: null,
        userPublicId: null,
        vote0: null,
        vote1: null,
        vote2: null,
      },
    ],
    // not secret
    [
      {
        userId: 'null',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        agree: false,
        disagree: false,
        abstain: true,
      },
      {
        userId: 'null',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: 'Enthaltung',
        vote1: null,
        vote2: null,
      },
    ],
  ];

  it.for(testingObjects)('should convert vote types correctly', ([input, expectedOutput]) => {
    const personVote = convertToPersonVoteStructure(input);
    const personVoteJson = JSON.stringify(personVote);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(personVoteJson).toBe(expectedJson);
  });

  it('should not mutate the original object', () => {
    const input: NormalVote = {
      userId: 'null',
      userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
      agree: false,
      disagree: false,
      abstain: true,
    };

    const originalJson = JSON.stringify(input);

    convertToPersonVoteStructure(input);

    const postConvertJson = JSON.stringify(input);

    expect(originalJson).toBe(postConvertJson);
  });
});

describe('', () => {
  it.todo('generateDetailItem');

  // server/utils/result
  it.todo('generateVoteResult');
  it.todo('getVoteResultData');
});
