import { describe, expect, it } from 'vitest';
import { generateNumberResults, convertToPersonVoteStructure, generateDetailItem } from '#server/utils/dataTransform';
import { generateVoteResult } from '#server/utils/result';
import type { VoteResultsResponse } from '#shared/types/results';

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

describe('generateDetailItem', () => {
  const testingObjects: [PersonVote, string[], VoteResultDetails][] = [
    // person has voted
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: 'Person1',
        vote1: 'Person1',
        vote2: 'Person2',
      },
      [
        'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
        '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
        'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
      ],
      {
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        hasVoted: true,
        vote: ['Person1', 'Person1', 'Person2'],
      },
    ],
    // person has not voted
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [
        '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
        'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
      ],
      {
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        hasVoted: false,
        vote: [null, null, null],
      },
    ],
    // person has voted but abstained
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [
        'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
        '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
        'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
      ],
      {
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        hasVoted: true,
        vote: [null, null, null],
      },
    ],
    // person has not voted but has votes (illegal)
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: 'Person1',
        vote1: 'Person2',
        vote2: null,
      },
      [
        '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
        'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
      ],
      {
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        hasVoted: false,
        vote: ['Person1', 'Person2', null],
      },
    ],
    // vote array is passed correctly
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: 'Person1',
        vote1: 'Person3',
        vote2: 'Person2',
      },
      [
        'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
        '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
        'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
      ],
      {
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        hasVoted: true,
        vote: ['Person1', 'Person3', 'Person2'],
      },
    ],
  ];

  it.for(testingObjects)('should generate the detail item correctly', ([vote, autoAbstainVoters, expectedOutput]) => {
    const detailItem = generateDetailItem(vote, autoAbstainVoters);
    const detailItemJson = JSON.stringify(detailItem);
    const expectedJson = JSON.stringify(expectedOutput);
    expect(detailItemJson).toBe(expectedJson);
  });

  it('should not mutate the original vote object', () => {
    const input: PersonVote = {
      userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
      userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
      vote0: 'Person1',
      vote1: 'Person3',
      vote2: 'Person2',
    };
    const autoAbstainVoters: string[] = [
      'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
      '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
      'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
    ];

    const originalVoteJson = JSON.stringify(input);

    generateDetailItem(input, autoAbstainVoters);

    const postConvertVoteJson = JSON.stringify(input);

    expect(originalVoteJson).toBe(postConvertVoteJson);
  });

  it('should not mutate the original autoAbstainVoters object', () => {
    const input: PersonVote = {
      userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
      userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
      vote0: 'Person1',
      vote1: 'Person3',
      vote2: 'Person2',
    };
    const autoAbstainVoters: string[] = [
      'b94d27b9934d3e08a52e52d7da7dabfac484efe37a5380ee9088f7ace2efcde9',
      '0b5b9ef638f49b8a2ae2e5eeab2182a52ee621a44d1dcb857bcf8d1927e2f4da',
      'eff9496dbbee413e622bd6088ae2365759c4be69908ca9647d8620d267b12980',
    ];

    const originalAutoAbstainerJson = JSON.stringify(autoAbstainVoters);

    generateDetailItem(input, autoAbstainVoters);

    const postConvertAbstainerJson = JSON.stringify(autoAbstainVoters);

    expect(originalAutoAbstainerJson).toBe(postConvertAbstainerJson);
  });

  const throwingTestingObjects: [PersonVote, string[]][] = [
    // userId is null
    [
      {
        userId: null,
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [],
    ],
    // userId is falsy (illegal)
    [
      {
        userId: '',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [],
    ],
    // userPublicId is null
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: null,
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [],
    ],
    // userPublicId is falsy
    [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '',
        vote0: null,
        vote1: null,
        vote2: null,
      },
      [],
    ],
  ];

  it.for(throwingTestingObjects)('should throw if userId is null or an empty string', ([input, autoAbstainVoters]) => {
    expect(() => generateDetailItem(input, autoAbstainVoters)).toThrow('userId is null on a public vote');
  });
});

// server/utils/result
describe('generateVoteResult', () => {
  // TODO: add more test data
  const testingObjects: {
    voteResults: PersonVote[];
    votingOptions: string[];
    isSecret: boolean;
    autoAbstainVoters: { userId: string }[];
    presentPeople: { userPublicId: string }[];
    expectedOutput: VoteResultsResponse;
  }[] = [
    // secret vote
    {
      voteResults: [{ userId: null, userPublicId: null, vote0: 'Person1', vote1: 'Person2', vote2: 'Person3' }],
      votingOptions: ['Person1', 'Person2', 'Person3'],
      isSecret: true,
      autoAbstainVoters: [],
      presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
      expectedOutput: {
        presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
        autoAbstainAmount: 0,
        voteNumbers: { Person1: 1, Person2: 1, Person3: 1 },
      },
    },
    // public vote
    {
      voteResults: [
        {
          userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          vote0: 'Person1',
          vote1: 'Person2',
          vote2: 'Person3',
        },
      ],
      votingOptions: ['Person1', 'Person2', 'Person3'],
      isSecret: false,
      autoAbstainVoters: [],
      presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
      expectedOutput: {
        presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
        autoAbstainAmount: 0,
        voteNumbers: { Person1: 1, Person2: 1, Person3: 1 },
        voteDetails: [
          {
            userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
            hasVoted: true,
            vote: ['Person1', 'Person2', 'Person3'],
          },
        ],
      },
    },
    // auto abstain
    {
      voteResults: [
        {
          userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          vote0: null,
          vote1: null,
          vote2: null,
        },
      ],
      votingOptions: ['Person1', 'Person2', 'Person3'],
      isSecret: false,
      autoAbstainVoters: [{ userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c' }],
      presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
      expectedOutput: {
        presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
        autoAbstainAmount: 1,
        voteNumbers: { Person1: 0, Person2: 0, Person3: 0 },
        voteDetails: [
          {
            userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
            hasVoted: false,
            vote: [null, null, null],
          },
        ],
      },
    },
    // vote for invalid people (illegal, this result seems horrible)
    {
      voteResults: [
        {
          userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          vote0: 'Person1',
          vote1: 'Person2',
          vote2: 'Person3',
        },
      ],
      votingOptions: [],
      isSecret: false,
      autoAbstainVoters: [],
      presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
      expectedOutput: {
        presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
        autoAbstainAmount: 0,
        voteNumbers: { Person1: 1, Person2: 1, Person3: 1 },
        voteDetails: [
          {
            userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
            hasVoted: true,
            vote: ['Person1', 'Person2', 'Person3'],
          },
        ],
      },
    },
    // auto abstain with vote (illegal)
    {
      voteResults: [
        {
          userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
          userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
          vote0: 'Person1',
          vote1: 'Person2',
          vote2: 'Person3',
        },
      ],
      votingOptions: ['Person1', 'Person2', 'Person3'],
      isSecret: false,
      autoAbstainVoters: [{ userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c' }],
      presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
      expectedOutput: {
        presentPeople: [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }],
        autoAbstainAmount: 1,
        voteNumbers: { Person1: 1, Person2: 1, Person3: 1 },
        voteDetails: [
          {
            userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
            hasVoted: false,
            vote: ['Person1', 'Person2', 'Person3'],
          },
        ],
      },
    },
  ];

  it.for(testingObjects)(
    'should generate a proper vote result',
    ({ voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople, expectedOutput }) => {
      const voteResult = generateVoteResult(voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople);
      const voteResultJson = JSON.stringify(voteResult);
      const expectedJson = JSON.stringify(expectedOutput);
      expect(voteResultJson).toBe(expectedJson);
    },
  );

  it('should not mutate the original voteResults array', () => {
    const voteResults: PersonVote[] = [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
    ];
    const votingOptions: string[] = ['Person1', 'Person2', 'Person3'];
    const isSecret: boolean = false;
    const autoAbstainVoters: { userId: string }[] = [{ userId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];
    const presentPeople: { userPublicId: string }[] = [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];

    const originalVoteResultsJson = JSON.stringify(voteResults);

    generateVoteResult(voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople);

    const postConvertVoteResutlsJson = JSON.stringify(voteResults);

    expect(originalVoteResultsJson).toBe(postConvertVoteResutlsJson);
  });

  it('should not mutate the original votingOptions array', () => {
    const voteResults: PersonVote[] = [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
    ];
    const votingOptions: string[] = ['Person1', 'Person2', 'Person3'];
    const isSecret: boolean = false;
    const autoAbstainVoters: { userId: string }[] = [{ userId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];
    const presentPeople: { userPublicId: string }[] = [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];

    const originalVotingOptionsJson = JSON.stringify(votingOptions);

    generateVoteResult(voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople);

    const postConvertVotingOptionsJson = JSON.stringify(votingOptions);

    expect(originalVotingOptionsJson).toBe(postConvertVotingOptionsJson);
  });

  it('should not mutate the original autoAbstainVoters array', () => {
    const voteResults: PersonVote[] = [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
    ];
    const votingOptions: string[] = ['Person1', 'Person2', 'Person3'];
    const isSecret: boolean = false;
    const autoAbstainVoters: { userId: string }[] = [{ userId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];
    const presentPeople: { userPublicId: string }[] = [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];

    const originalAutoAbstainerJson = JSON.stringify(autoAbstainVoters);

    generateVoteResult(voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople);

    const postConvertAutoAbstainerJson = JSON.stringify(autoAbstainVoters);

    expect(originalAutoAbstainerJson).toBe(postConvertAutoAbstainerJson);
  });

  it('should not mutate the original presentPeople array', () => {
    const voteResults: PersonVote[] = [
      {
        userId: '65a835d430735eaa3b89f9a9ce32d52205e9313d7178dfda061cdf54637bd73c',
        userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a',
        vote0: null,
        vote1: null,
        vote2: null,
      },
    ];
    const votingOptions: string[] = ['Person1', 'Person2', 'Person3'];
    const isSecret: boolean = false;
    const autoAbstainVoters: { userId: string }[] = [{ userId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];
    const presentPeople: { userPublicId: string }[] = [{ userPublicId: '0192ce11-26d5-7dc3-9305-1426de888c5a' }];

    const originalPresentPeopleJson = JSON.stringify(presentPeople);

    generateVoteResult(voteResults, votingOptions, isSecret, autoAbstainVoters, presentPeople);

    const postConvertPresentPeopleJson = JSON.stringify(presentPeople);

    expect(originalPresentPeopleJson).toBe(postConvertPresentPeopleJson);
  });
});

it.todo('getVoteResultData');
