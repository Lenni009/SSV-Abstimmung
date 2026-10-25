import { csvHead, csvSeparator } from '../variables/export';
import type { VoteResults } from '~/types/voteMeta';
import { amountOfValidVotes } from '#shared/variables/vote';
import { booleanToLanguage } from './text';
import { timestampToDate } from './time';

const createVoteMeta = ({
  isSecret,
  title,
  description,
  board,
  createdBy,
  createdAt,
  autoAbstainAmount,
}: VoteResults) => [
  ['Titel', title],
  ['Beschreibung', description],
  ['Gremium', board],
  ['Erstellt von', `${createdBy.userName ?? ''}${createdBy.isNameChanged ? '*' : ''}`],
  ['Erstellt am', timestampToDate(createdAt).toLocaleDateString()],
  ['Geheim', booleanToLanguage(isSecret)],
  ['Vorzeitig beendet', booleanToLanguage(Boolean(autoAbstainAmount))],
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- needed during SSR
  ['URL', globalThis?.location?.href],
];

// Person1 \n Person2 \n Person3
function createVoterList({ presentPeople }: VoteResults) {
  const voterList = presentPeople.map((person) => [`${person.userName}${person.isNameChanged ? '*' : ''}`]);
  return [['Anwesende Stimmberechtigte:'], ...voterList];
}

// 0123456789abcdef
const createResultsHash = (resultsHash: string | null) => [
  // oxlint-disable-next-line typescript/no-unnecessary-condition -- needed during SSR
  [`Die Abstimmung kann hier verifiziert werden: ${globalThis?.location?.href}`],
  ['Verifikationscode:', resultsHash ?? ''],
];

// Ja, 3 \n Nein, 2 \n Enthaltung, 1
function createGeneralResultList({ voteNumbers, isPersonVote, autoAbstainAmount, presentPeople }: VoteResults) {
  const notVotedRow = [
    `${isPersonVote ? 'A' : 'Davon a'}utomatische Enthaltungen (nicht abgestimmt)`,
    autoAbstainAmount,
  ];

  const voteNumberEntries = Object.entries(voteNumbers);
  const isSinglePersonVote = voteNumberEntries.length === 1;

  const personName = voteNumberEntries[0]?.[0] ?? '';
  const achievedVotes = voteNumberEntries[0]?.[1] ?? 0;
  const possibleVotes = presentPeople.length * amountOfValidVotes;
  const isOverHalf = achievedVotes > possibleVotes / 2;
  const numbersForSinglePerson = [
    ['Name', personName],
    ['Erhaltene Stimmen', achievedVotes],
    ['Erreichbare Stimmen', possibleVotes],
    ['Mehr als 50% erreicht', booleanToLanguage(isOverHalf)],
  ];

  const resultData: (string | number)[][] = [['Ergebnisse']];

  if (isSinglePersonVote) {
    resultData.push(...numbersForSinglePerson);
  } else {
    resultData.push(...voteNumberEntries);
  }

  if (autoAbstainAmount) resultData.push(notVotedRow);

  return resultData;
}

// Person1, Ja \n Person2, Nein \n Person3, Enthaltung
// Person1, Person1, Person2, Person3 \n Person2, Person1, Person2, \n Person3, Person3
function createDetailedResultsList({ isPersonVote, voteDetails }: VoteResults) {
  if (!voteDetails) return [];

  const amountOfVoteHeaders = isPersonVote ? amountOfValidVotes : 1;
  const voteHeaders = Array.from({ length: amountOfVoteHeaders }, () => 'Stimme');
  const tableHeader = ['Name', ...voteHeaders];

  const voteDetailsTable = voteDetails
    .map(({ userName, isNameChanged, vote, hasVoted }) => [
      `${userName}${isNameChanged ? '*' : ''}`,
      ...vote.slice(0, isPersonVote ? amountOfValidVotes : 1),
      hasVoted ? '' : '(nicht abgestimmt)',
    ])
    .map((item) => item.map((cell) => cell ?? ''));

  return [['Detaillierte Ergebnisse'], tableHeader, ...voteDetailsTable];
}

const createFooter = () => ['*Name angepasst'];

const escapeDoubleQuotes = (content: string) => content.replaceAll('"', '""');

function buildResultExportText(voteData: VoteResults, resultsHash: string | null) {
  const csvArray = [
    ...createVoteMeta(voteData),
    [],
    ...createVoterList(voteData),
    [],
    ...createGeneralResultList(voteData),
    [],
    ...createDetailedResultsList(voteData),
    [],
    ...createResultsHash(resultsHash),
    [],
  ];

  if (voteData.createdBy.isNameChanged || voteData.presentPeople.some((item) => item.isNameChanged)) {
    csvArray.push(createFooter());
  }

  const sanitisedCsvArray = csvArray.map((row) =>
    // oxlint-disable-next-line typescript/no-unnecessary-condition -- needed during SSR
    row.filter((item) => item !== undefined).map((cell) => `"${escapeDoubleQuotes(cell.toString().trim())}"`),
  );

  const resultText = sanitisedCsvArray.map((row) => row.join(csvSeparator)).join('\n');

  return `${csvHead}
${resultText}`;
}

export function buildExportFile(voteData: VoteResults, resultsHash: string | null) {
  const { createdAt, title, board } = voteData;
  const text = buildResultExportText(voteData, resultsHash);

  const textFile = new File([text], `${timestampToDate(createdAt).toLocaleDateString()}_${board}_${title}.csv`, {
    type: 'text/plain',
  });
  return textFile;
}
